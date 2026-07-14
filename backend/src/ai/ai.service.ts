import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import * as Sentry from '@sentry/nestjs';
import { ARCHITECT_SYSTEM_PROMPT } from './system-prompt';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import { AiUnavailableException } from '../common/exceptions/ai-unavailable.exception';
import { MailService } from '../mail/mail.service';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  /** Optional base64-encoded image (PNG/JPEG) to include with this message */
  imageBase64?: string;
  imageMediaType?: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
  /** Multiple images to include with this message */
  images?: Array<{ base64: string; mediaType: string }>;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  model: string;
  creditMultiplier: number;
  creditsUsed: number;
  // Anthropic prompt-cache observability. Both are counted inside inputTokens.
  cacheCreationInputTokens?: number;
  cacheReadInputTokens?: number;
}

export type StreamEvent =
  | { type: 'chunk'; text: string }
  | { type: 'usage'; usage: TokenUsage };

/**
 * System prompt input for streamWithCustomPrompt / chatWithCustomPrompt.
 * - string: legacy form, sent as a single cache block.
 * - { static, dynamic }: split form, sent as two cache_control blocks at 1h TTL.
 *   Used by LEARN-mode so the static skeleton stays warm across users while
 *   the dynamic per-session block reuses across turns within a session.
 */
export type SystemPromptInput = string | { static: string; dynamic: string };

// Sonnet — fast and cost-effective for conversation / Q&A
const AI_MODEL_CHAT = 'claude-sonnet-4-6';
const CHAT_CREDIT_MULTIPLIER = 1;

// Haiku — cheapest model for simple content generation
const AI_MODEL_LIGHT = 'claude-haiku-4-5-20251001';
const LIGHT_CREDIT_MULTIPLIER = 0.5;

// Opus — most intelligent model for final design generation
const AI_MODEL_DESIGN = 'claude-opus-4-8';
const DESIGN_CREDIT_MULTIPLIER = 5;

const MAX_TOKENS = 16384;

@Injectable()
export class AiService {
  private client: Anthropic;
  private readonly logger = new Logger(AiService.name);

  // --- Provider-outage circuit-breaker. When the Anthropic account runs out of
  // credit (400 "credit balance too low"), the key dies (401/403) or the API is
  // sustainedly overloaded (429/529), we open the breaker for a cooldown and
  // fail every AI call FAST with an AiUnavailableException instead of hammering
  // a dead API on every request. In-memory + per-process (same model as the
  // fairUseNotified Set) — each instance trips independently within seconds, and
  // it self-heals: once the cooldown elapses the next call probes the API again.
  private breakerOpenUntil = 0;
  private readonly breakerCooldownMs: number;
  // Rate-limits the ops alert (email + tagged Sentry). We alert the moment an
  // outage is detected, then suppress re-alerts for this interval so a sustained
  // outage pings at most hourly (a useful "still down — top up the balance"
  // reminder) instead of on every probe.
  private outageAlertedUntil = 0;
  private readonly outageAlertIntervalMs: number;

  constructor(
    private configService: ConfigService,
    private featureFlags: FeatureFlagService,
    private mailService: MailService,
  ) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY'),
      // Anthropic is the true throughput ceiling under load. The SDK retries
      // 429/5xx with jittered backoff honouring `retry-after`; widen from the
      // default 2 → 4 to smooth launch-spike rate-limit blips. Explicit long
      // timeout so a big Opus design generation isn't cut off prematurely.
      maxRetries: 4,
      timeout: 120_000,
    });
    this.breakerCooldownMs = Number(
      this.configService.get<string>('AI_BREAKER_COOLDOWN_MS') ?? 60_000,
    );
    this.outageAlertIntervalMs = Number(
      this.configService.get<string>('AI_OUTAGE_ALERT_INTERVAL_MS') ??
        60 * 60 * 1000,
    );
  }

  // ─── Provider availability: kill-switch + circuit-breaker ─────────────────

  /**
   * Whether the Anthropic caught error means AI is unavailable to US (not a
   * per-request bug): the account is out of credit (400 "credit balance too
   * low"), the key is dead/blocked (401/403), or the API is overloaded/rate-
   * limited even after the SDK's retries (429/529). Any OTHER 400 is a genuine
   * request bug and must NOT trip the breaker or be masked as an outage.
   */
  private isAiUnavailableError(error: unknown): boolean {
    if (!(error instanceof Anthropic.APIError)) return false;
    const status = error.status;
    if (status === 400) {
      const haystack = `${error.message ?? ''}`.toLowerCase();
      return /credit balance|too low|billing/.test(haystack);
    }
    return (
      status === 401 || status === 403 || status === 429 || status === 529
    );
  }

  /** True while AI is serviceable (kill-switch on AND breaker closed). */
  isAiAvailable(): boolean {
    return (
      this.featureFlags.isEnabled('ai_enabled') &&
      this.breakerOpenUntil <= Date.now()
    );
  }

  /** Ops/telemetry snapshot of the AI availability state. */
  getAvailabilityStatus() {
    return {
      available: this.isAiAvailable(),
      killSwitchOn: this.featureFlags.isEnabled('ai_enabled'),
      breakerOpen: this.breakerOpenUntil > Date.now(),
      breakerOpenUntil:
        this.breakerOpenUntil > Date.now()
          ? new Date(this.breakerOpenUntil).toISOString()
          : null,
    };
  }

  /**
   * Fail fast when AI is known-unavailable — the admin kill-switch is off, or
   * the breaker is open after a recent provider outage. Throws
   * AiUnavailableException so callers surface the honest "temporarily
   * unavailable" experience instead of waiting on a dead API. Called at the top
   * of every public entry point BEFORE the SDK call.
   */
  private assertAiAvailable(): void {
    if (!this.featureFlags.isEnabled('ai_enabled')) {
      throw new AiUnavailableException();
    }
    if (this.breakerOpenUntil > Date.now()) {
      throw new AiUnavailableException();
    }
  }

  /**
   * Central catch handler for every Anthropic call. A provider-outage error
   * trips the breaker, fires a one-shot ops alert (email + Sentry) on the first
   * detection, and is converted to an AiUnavailableException; everything else is
   * logged and rethrown unchanged so real request bugs aren't masked. Always
   * throws (return type `never`).
   */
  private handleAiError(error: unknown, context: string): never {
    if (this.isAiUnavailableError(error)) {
      const now = Date.now();
      this.breakerOpenUntil = now + this.breakerCooldownMs;
      const shouldAlert = this.outageAlertedUntil <= now;
      if (shouldAlert) {
        this.outageAlertedUntil = now + this.outageAlertIntervalMs;
        const reason = error instanceof Error ? error.message : String(error);
        this.logger.error(
          `[AI_UNAVAILABLE] Provider outage detected (${context}) — ` +
            `breaker open ${this.breakerCooldownMs}ms. Reason: ${reason}`,
        );
        // One clearly-tagged Sentry alert carrying the raw provider reason so
        // "credit balance too low" is visible to the team.
        Sentry.captureException(error, {
          tags: { ai_billing_exhausted: 'true' },
          level: 'fatal',
        });
        // Email the operator so the balance can be topped up promptly. Never
        // let a mail failure escape into the request path.
        void this.mailService
          .sendAiOutageAlertEmail(reason)
          .catch((e) =>
            this.logger.warn(
              `AI outage alert email failed: ${(e as Error).message}`,
            ),
          );
      }
      throw new AiUnavailableException();
    }
    this.logger.error(`Error calling Claude (${context})`, error as Error);
    throw error;
  }

  /**
   * Stream chat response using Sonnet (conversation / Q&A).
   * Yields text chunks, then a final usage event.
   */
  async *streamChat(
    messages: ChatMessage[],
    extraInstruction?: string,
    options?: { maxTokens?: number },
  ): AsyncGenerator<StreamEvent> {
    // Split form so the large, call-invariant ARCHITECT_SYSTEM_PROMPT is a
    // stable 1h-cached block shared across every chat/design session, while a
    // per-call extraInstruction (when present) caches separately instead of
    // busting the whole prefix. Previously this was one concatenated string in
    // a 5-min block, so any extraInstruction change re-billed the full prompt.
    yield* this.streamWithModel(
      AI_MODEL_CHAT,
      CHAT_CREDIT_MULTIPLIER,
      { static: ARCHITECT_SYSTEM_PROMPT, dynamic: extraInstruction ?? '' },
      messages,
      options?.maxTokens,
    );
  }

  /**
   * Stream design generation using Opus (final architecture output).
   * Yields text chunks, then a final usage event.
   */
  async *streamDesign(
    messages: ChatMessage[],
    extraInstruction?: string,
    options?: { maxTokens?: number },
  ): AsyncGenerator<StreamEvent> {
    // Same 1h split-cache treatment as streamChat — the architect prompt is the
    // single largest, most-reused input in the active product, so keeping it
    // warm for an hour is the biggest prompt-cache win.
    yield* this.streamWithModel(
      AI_MODEL_DESIGN,
      DESIGN_CREDIT_MULTIPLIER,
      { static: ARCHITECT_SYSTEM_PROMPT, dynamic: extraInstruction ?? '' },
      messages,
      options?.maxTokens,
    );
  }

  /**
   * Stream a DESIGN turn on the architect prompt at the given model tier. Single
   * entry point so free/degraded (Haiku), standard-paid (Sonnet) and premium
   * Pro+ (Opus) all share the IDENTICAL { static: ARCHITECT_SYSTEM_PROMPT,
   * dynamic } prompt — only the model + credit multiplier differ, so there's no
   * prompt drift between tiers. Replaces the streamChat/streamDesign split for
   * the design path.
   */
  async *streamArchitect(
    messages: ChatMessage[],
    extraInstruction: string | undefined,
    options: { tier: 'light' | 'standard' | 'premium'; maxTokens?: number },
  ): AsyncGenerator<StreamEvent> {
    const [model, multiplier] =
      options.tier === 'premium'
        ? [AI_MODEL_DESIGN, DESIGN_CREDIT_MULTIPLIER]
        : options.tier === 'light'
          ? [AI_MODEL_LIGHT, LIGHT_CREDIT_MULTIPLIER]
          : [AI_MODEL_CHAT, CHAT_CREDIT_MULTIPLIER];
    yield* this.streamWithModel(
      model as string,
      multiplier as number,
      { static: ARCHITECT_SYSTEM_PROMPT, dynamic: extraInstruction ?? '' },
      messages,
      options.maxTokens,
    );
  }

  /**
   * Stream chat with a custom system prompt using Sonnet (for Learn mode).
   * Yields text chunks, then a final usage event.
   */
  async *streamWithCustomPrompt(
    systemPrompt: SystemPromptInput,
    messages: ChatMessage[],
    options?: { maxTokens?: number; useLight?: boolean },
  ): AsyncGenerator<StreamEvent> {
    const model = options?.useLight ? AI_MODEL_LIGHT : AI_MODEL_CHAT;
    const multiplier = options?.useLight
      ? LIGHT_CREDIT_MULTIPLIER
      : CHAT_CREDIT_MULTIPLIER;
    yield* this.streamWithModel(
      model,
      multiplier,
      systemPrompt,
      messages,
      options?.maxTokens,
    );
  }

  /**
   * Wrap the system prompt in the structured-block form for Anthropic prompt
   * caching. Minimum cacheable size is ~1024 tokens (Sonnet/Opus) or ~2048
   * (Haiku); below that Anthropic silently skips caching.
   *
   * - String input: single ephemeral block (5-minute TTL — legacy behavior
   *   for non-LEARN callers).
   * - Structured input: two blocks at 1-hour TTL. The static skeleton is
   *   shared across users learning the same category, and the dynamic block
   *   stays constant within a session — both benefit from longer cache life.
   */
  private buildCachedSystem(systemPrompt: SystemPromptInput) {
    if (typeof systemPrompt === 'string') {
      return [
        {
          type: 'text' as const,
          text: systemPrompt,
          cache_control: { type: 'ephemeral' as const },
        },
      ];
    }
    const blocks: Array<{
      type: 'text';
      text: string;
      cache_control?: { type: 'ephemeral'; ttl?: '5m' | '1h' };
    }> = [
      {
        type: 'text' as const,
        text: systemPrompt.static,
        cache_control: { type: 'ephemeral' as const, ttl: '1h' as const },
      },
    ];
    if (systemPrompt.dynamic && systemPrompt.dynamic.length > 0) {
      blocks.push({
        type: 'text' as const,
        text: systemPrompt.dynamic,
        cache_control: { type: 'ephemeral' as const, ttl: '1h' as const },
      });
    }
    return blocks;
  }

  private async *streamWithModel(
    model: string,
    creditMultiplier: number,
    systemPrompt: SystemPromptInput,
    messages: ChatMessage[],
    maxTokensOverride?: number,
  ): AsyncGenerator<StreamEvent> {
    this.assertAiAvailable();
    try {
      const stream = this.client.messages.stream({
        model,
        max_tokens: maxTokensOverride ?? MAX_TOKENS,
        system: this.buildCachedSystem(systemPrompt),
        messages: messages.map((m) => this.buildMessage(m)),
      });

      let outputText = '';
      for await (const event of stream) {
        if (
          event.type === 'content_block_delta' &&
          event.delta.type === 'text_delta'
        ) {
          outputText += event.delta.text;
          yield { type: 'chunk', text: event.delta.text };
        }
      }

      const finalMessage = await stream.finalMessage();
      const inputTokens = finalMessage.usage?.input_tokens ?? 0;
      const outputTokens = finalMessage.usage?.output_tokens ?? 0;
      const cacheCreationInputTokens =
        finalMessage.usage?.cache_creation_input_tokens ?? 0;
      const cacheReadInputTokens =
        finalMessage.usage?.cache_read_input_tokens ?? 0;
      const totalTokens = inputTokens + outputTokens;

      if (outputTokens <= 5 || !outputText.trim()) {
        this.logger.warn(
          `Near-empty AI response (${model}): stop=${finalMessage.stop_reason}, ` +
            `in=${inputTokens}, out=${outputTokens}, ` +
            `content_blocks=${finalMessage.content?.length ?? 0}, ` +
            `text="${outputText.slice(0, 100)}", ` +
            `msgs=${messages.length} [${messages.map((m) => m.role).join(',')}]`,
        );
      }

      yield {
        type: 'usage',
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
          model,
          creditMultiplier,
          creditsUsed: totalTokens * creditMultiplier,
          cacheCreationInputTokens,
          cacheReadInputTokens,
        },
      };
    } catch (error) {
      this.handleAiError(error, `stream:${model}`);
    }
  }

  /**
   * Non-streaming chat using Sonnet. Returns text + usage.
   */
  async chat(
    messages: ChatMessage[],
  ): Promise<{ text: string; usage: TokenUsage }> {
    return this.chatWithModel(
      AI_MODEL_CHAT,
      CHAT_CREDIT_MULTIPLIER,
      { static: ARCHITECT_SYSTEM_PROMPT, dynamic: '' },
      messages,
    );
  }

  /**
   * Non-streaming chat with custom prompt using Sonnet. Returns text + usage.
   *
   * Accepts either a plain string (single 5-min cache block) or the structured
   * `{ static, dynamic }` form (two 1-hour cache blocks). Prefer the structured
   * form when the static skeleton is shared across calls (e.g. a fixed JSON
   * schema) and only a small part varies — it keeps the skeleton warm for an
   * hour and avoids cache-busting the prefix with per-call data.
   */
  async chatWithCustomPrompt(
    systemPrompt: SystemPromptInput,
    messages: ChatMessage[],
    options?: { useLight?: boolean },
  ): Promise<{ text: string; usage: TokenUsage }> {
    const model = options?.useLight ? AI_MODEL_LIGHT : AI_MODEL_CHAT;
    const multiplier = options?.useLight
      ? LIGHT_CREDIT_MULTIPLIER
      : CHAT_CREDIT_MULTIPLIER;
    return this.chatWithModel(model, multiplier, systemPrompt, messages);
  }

  /**
   * Simple text generation — takes a single prompt, returns the AI text.
   * Uses claude-haiku for cost-effective content generation tasks.
   */
  /**
   * Generate text with a PDF document attached. Uses Claude's native document understanding.
   */
  async generateTextWithDocument(
    prompt: string,
    document: { base64: string; mediaType: string },
    options?: { maxTokens?: number },
  ): Promise<{ text: string; usage: TokenUsage }> {
    const model = AI_MODEL_LIGHT;
    const creditMultiplier = LIGHT_CREDIT_MULTIPLIER;
    this.assertAiAvailable();
    try {
      const response = await this.client.messages.create({
        model,
        max_tokens: options?.maxTokens ?? 1500,
        temperature: 0,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'document',
                source: {
                  type: 'base64',
                  media_type: document.mediaType as 'application/pdf',
                  data: document.base64,
                },
              },
              { type: 'text', text: prompt },
            ],
          },
        ],
      });
      const textBlock = response.content.find((b) => b.type === 'text');
      const inputTokens = response.usage?.input_tokens ?? 0;
      const outputTokens = response.usage?.output_tokens ?? 0;
      const cacheCreationInputTokens =
        response.usage?.cache_creation_input_tokens ?? 0;
      const cacheReadInputTokens = response.usage?.cache_read_input_tokens ?? 0;
      const totalTokens = inputTokens + outputTokens;
      return {
        text: textBlock ? textBlock.text : '',
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
          model,
          creditMultiplier,
          creditsUsed: Math.ceil(totalTokens * creditMultiplier),
          cacheCreationInputTokens,
          cacheReadInputTokens,
        },
      };
    } catch (error) {
      this.handleAiError(error, `document:${model}`);
    }
  }

  async generateText(
    prompt: string,
    options?: {
      maxTokens?: number;
      system?: SystemPromptInput;
      temperature?: number;
    },
  ): Promise<{ text: string; usage: TokenUsage }> {
    const model = AI_MODEL_LIGHT;
    const creditMultiplier = LIGHT_CREDIT_MULTIPLIER;
    this.assertAiAvailable();
    try {
      const response = await this.client.messages.create({
        model,
        max_tokens: options?.maxTokens ?? 1200,
        // temperature: 0 for deterministic extraction/scoring tasks (fewer
        // retries, more consistent + cache-friendly output). Omitted otherwise
        // so the SDK default applies for creative generations.
        ...(options?.temperature !== undefined
          ? { temperature: options.temperature }
          : {}),
        // Optional cached system block. Pass the large, call-invariant skeleton
        // here (and keep only volatile data in `prompt`) so Haiku can serve it
        // from cache at ~10% of input price. Haiku's cache floor is ~2048
        // tokens — smaller skeletons simply won't cache, which is harmless.
        ...(options?.system
          ? { system: this.buildCachedSystem(options.system) }
          : {}),
        messages: [{ role: 'user', content: prompt }],
      });
      const textBlock = response.content.find((b) => b.type === 'text');
      const inputTokens = response.usage?.input_tokens ?? 0;
      const outputTokens = response.usage?.output_tokens ?? 0;
      const cacheCreationInputTokens =
        response.usage?.cache_creation_input_tokens ?? 0;
      const cacheReadInputTokens = response.usage?.cache_read_input_tokens ?? 0;
      const totalTokens = inputTokens + outputTokens;
      const usage: TokenUsage = {
        inputTokens,
        outputTokens,
        totalTokens,
        model,
        creditMultiplier,
        creditsUsed: Math.ceil(totalTokens * creditMultiplier),
        cacheCreationInputTokens,
        cacheReadInputTokens,
      };
      return { text: textBlock ? textBlock.text : '', usage };
    } catch (error) {
      this.handleAiError(error, `generate:${model}`);
    }
  }

  private async chatWithModel(
    model: string,
    creditMultiplier: number,
    systemPrompt: SystemPromptInput,
    messages: ChatMessage[],
  ): Promise<{ text: string; usage: TokenUsage }> {
    this.assertAiAvailable();
    try {
      const response = await this.client.messages.create({
        model,
        max_tokens: MAX_TOKENS,
        system: this.buildCachedSystem(systemPrompt),
        messages: messages.map((m) => this.buildMessage(m)),
      });

      const textBlock = response.content.find((block) => block.type === 'text');
      const text = textBlock ? textBlock.text : '';

      const inputTokens = response.usage?.input_tokens ?? 0;
      const outputTokens = response.usage?.output_tokens ?? 0;
      const cacheCreationInputTokens =
        response.usage?.cache_creation_input_tokens ?? 0;
      const cacheReadInputTokens = response.usage?.cache_read_input_tokens ?? 0;
      const totalTokens = inputTokens + outputTokens;

      return {
        text,
        usage: {
          inputTokens,
          outputTokens,
          cacheCreationInputTokens,
          cacheReadInputTokens,
          totalTokens,
          model,
          creditMultiplier,
          creditsUsed: totalTokens * creditMultiplier,
        },
      };
    } catch (error) {
      this.handleAiError(error, `chat:${model}`);
    }
  }

  private buildMessage(m: ChatMessage) {
    type ImageMediaType =
      | 'image/png'
      | 'image/jpeg'
      | 'image/webp'
      | 'image/gif';
    const hasImages = (m.images && m.images.length > 0) || m.imageBase64;
    if (hasImages) {
      this.logger.debug(
        `buildMessage: role=${m.role}, images=${m.images?.length ?? 0}, imageBase64=${!!m.imageBase64}, content=${m.content.substring(0, 80)}...`,
      );
    }
    if (hasImages && m.role === 'user') {
      const content: Array<
        | {
            type: 'image';
            source: {
              type: 'base64';
              media_type: ImageMediaType;
              data: string;
            };
          }
        | { type: 'text'; text: string }
      > = [];

      if (m.images) {
        for (const img of m.images) {
          content.push({
            type: 'image' as const,
            source: {
              type: 'base64' as const,
              media_type: (img.mediaType || 'image/png') as ImageMediaType,
              data: img.base64,
            },
          });
        }
      }

      if (m.imageBase64) {
        content.push({
          type: 'image' as const,
          source: {
            type: 'base64' as const,
            media_type: (m.imageMediaType || 'image/png') as ImageMediaType,
            data: m.imageBase64,
          },
        });
      }

      content.push({ type: 'text' as const, text: m.content });

      return { role: m.role as 'user', content };
    }
    return { role: m.role, content: m.content };
  }
}
