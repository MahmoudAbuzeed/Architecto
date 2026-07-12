import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { ARCHITECT_SYSTEM_PROMPT } from './system-prompt';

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

  constructor(private configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY'),
      // Anthropic is the true throughput ceiling under load. The SDK retries
      // 429/5xx with jittered backoff honouring `retry-after`; widen from the
      // default 2 → 4 to smooth launch-spike rate-limit blips. Explicit long
      // timeout so a big Opus design generation isn't cut off prematurely.
      maxRetries: 4,
      timeout: 120_000,
    });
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
      this.logger.error(`Error streaming from Claude (${model})`, error);
      throw error;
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
      this.logger.error(`Error calling Claude with document (${model})`, error);
      throw error;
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
      this.logger.error(`Error calling Claude (${model})`, error);
      throw error;
    }
  }

  private async chatWithModel(
    model: string,
    creditMultiplier: number,
    systemPrompt: SystemPromptInput,
    messages: ChatMessage[],
  ): Promise<{ text: string; usage: TokenUsage }> {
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
      this.logger.error(`Error calling Claude (${model})`, error);
      throw error;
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
