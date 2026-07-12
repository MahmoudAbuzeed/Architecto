import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { StreamEvent, TokenUsage } from '../ai/ai.service';

export const EMPTY_USER_MESSAGE_HASH = createHash('sha256')
  .update('')
  .digest('hex');
export const ROOT_LOOKUP_KEY = `ROOT:${EMPTY_USER_MESSAGE_HASH}`;

const CHAT_MODEL_FALLBACK = 'claude-sonnet-4-6';
const CHAT_CREDIT_MULTIPLIER = 1;

// Replay chunk shape — match observed live-stream cadence so the UX is
// indistinguishable from a real Claude stream.
const REPLAY_CHUNK_SIZE = 80;
const REPLAY_CHUNK_DELAY_MS = 12;

export interface LearnContextInputs {
  promptVersion: string;
  category: string;
  topicSlug: string;
  level: string;
  language: string;
  difficulty: string | null;
  isDeepDive: boolean;
  isGeneratedTopic: boolean;
  // AI model tier the lesson is generated with ('light' = Haiku for free,
  // 'standard' = Sonnet for paid). NO LONGER part of the cache key: free and
  // paid learners share ONE tree so paid-generated (Sonnet) content warms the
  // cache for free users too, and cache misses are authored with Sonnet (see
  // chat.service LEARN_CACHE_AUTHOR_MODEL) so the shared artifact is always the
  // higher-quality one. Retained on the input for telemetry / callers only.
  modelTier?: string;
  // Lesson delivery style ('adventure' | 'calm'). MUST be part of the key:
  // calm and adventure produce different assistant turns for the same topic,
  // and cache HITs replay buffered turns — without this, a calm learner could
  // be served a theatrical adventure turn. Optional; unset → 'adventure'.
  presentationMode?: string;
}

export interface RecordMissArgs {
  contextId: string;
  parentNodeId: string | null;
  userMessageHash: string;
  userMessageSample: string | null;
  assistantContent: string;
  turnIndex: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  modelUsed: string;
}

export type CacheInvalidationScope =
  | 'ALL'
  | 'PROMPT_VERSION'
  | 'TOPIC'
  | 'TOPIC_LEVEL'
  | 'LANGUAGE'
  | 'CONTEXT'
  | 'NODE';

@Injectable()
export class LearnCacheService {
  private readonly logger = new Logger(LearnCacheService.name);
  private readonly promptVersionCache = new Map<string, string>(); // version → id

  constructor(private readonly prisma: PrismaService) {}

  // ─── Hashing & canonicalization ─────────────────────────────────────

  /** Light canonicalization — lowercase, trim, collapse whitespace, NFKC. */
  canonicalizeUserMessage(text: string): string {
    return text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  computeUserMessageHash(text: string): string {
    return createHash('sha256')
      .update(this.canonicalizeUserMessage(text))
      .digest('hex');
  }

  computeContextKey(inputs: LearnContextInputs): string {
    // NOTE: modelTier is intentionally NOT hashed — free (Haiku) and paid
    // (Sonnet) learners share one cache tree per topic/level/language/mode so
    // each warms the cache for the other. Adding it back would re-fork the tree
    // and halve the free-tier hit rate. (Changing the fields below rehashes all
    // keys → existing contexts orphan and rebuild lazily; pre-warm first.)
    const canonical = JSON.stringify({
      v: inputs.promptVersion,
      c: inputs.category,
      t: inputs.topicSlug,
      l: inputs.level,
      lang: inputs.language,
      d: inputs.difficulty ?? '',
      dd: inputs.isDeepDive,
      gt: inputs.isGeneratedTopic,
      p: inputs.presentationMode ?? 'adventure',
    });
    return createHash('sha256').update(canonical).digest('hex');
  }

  computeLookupKey(
    parentNodeId: string | null,
    userMessageHash: string,
  ): string {
    return parentNodeId === null
      ? ROOT_LOOKUP_KEY
      : `${parentNodeId}:${userMessageHash}`;
  }

  // ─── Prompt version registry ────────────────────────────────────────

  async getOrCreatePromptVersion(
    version: string,
    category: string,
  ): Promise<string> {
    const cached = this.promptVersionCache.get(version);
    if (cached) return cached;

    const existing = await this.prisma.learnPromptVersion.findUnique({
      where: { version },
    });
    if (existing) {
      this.promptVersionCache.set(version, existing.id);
      return existing.id;
    }

    const created = await this.prisma.learnPromptVersion.create({
      data: { version, category, isActive: true },
    });
    this.promptVersionCache.set(version, created.id);
    return created.id;
  }

  // ─── Context resolution ─────────────────────────────────────────────

  async resolveContext(inputs: LearnContextInputs) {
    const promptVersionId = await this.getOrCreatePromptVersion(
      inputs.promptVersion,
      inputs.category,
    );
    const contextKey = this.computeContextKey(inputs);

    return this.prisma.learnConversationContext.upsert({
      where: { contextKey },
      create: {
        contextKey,
        promptVersionId,
        category: inputs.category,
        topicSlug: inputs.topicSlug,
        level: inputs.level,
        language: inputs.language,
        difficulty: inputs.difficulty,
        isDeepDive: inputs.isDeepDive,
        isGeneratedTopic: inputs.isGeneratedTopic,
      },
      update: {},
    });
  }

  // ─── Session cache state ────────────────────────────────────────────

  async ensureSessionState(sessionId: string, contextId: string) {
    return this.prisma.learnSessionCacheState.upsert({
      where: { sessionId },
      create: { sessionId, contextId, currentNodeId: null },
      update: {},
    });
  }

  async getSessionState(sessionId: string) {
    return this.prisma.learnSessionCacheState.findUnique({
      where: { sessionId },
    });
  }

  /**
   * Walk the cache tree by replaying the session's user-message history.
   * Used on session resume to rebuild currentNodeId after a server restart
   * or when a session was started before the cache feature shipped.
   *
   * Returns the deepest node we successfully matched (or null if even the
   * root is a miss). The session's currentNodeId is updated to match.
   */
  async restoreSessionStateFromHistory(
    sessionId: string,
    contextId: string,
    userMessages: string[],
  ): Promise<string | null> {
    let parentNodeId: string | null = null;
    let lastMatchedNodeId: string | null = null;

    // Turn 0: root node (parent null, empty hash)
    const root = await this.prisma.learnConversationNode.findUnique({
      where: { contextId_lookupKey: { contextId, lookupKey: ROOT_LOOKUP_KEY } },
    });
    if (!root) return null;
    lastMatchedNodeId = root.id;
    parentNodeId = root.id;

    for (const msg of userMessages) {
      const hash = this.computeUserMessageHash(msg);
      const lookupKey = this.computeLookupKey(parentNodeId, hash);
      const next: { id: string } | null =
        await this.prisma.learnConversationNode.findUnique({
          where: { contextId_lookupKey: { contextId, lookupKey } },
          select: { id: true },
        });
      if (!next) break;
      lastMatchedNodeId = next.id;
      parentNodeId = next.id;
    }

    await this.prisma.learnSessionCacheState.update({
      where: { sessionId },
      data: { currentNodeId: lastMatchedNodeId },
    });
    return lastMatchedNodeId;
  }

  // ─── Tree lookup ────────────────────────────────────────────────────

  async lookupNode(
    contextId: string,
    parentNodeId: string | null,
    userMessageHash: string,
  ) {
    const lookupKey = this.computeLookupKey(parentNodeId, userMessageHash);
    return this.prisma.learnConversationNode.findUnique({
      where: { contextId_lookupKey: { contextId, lookupKey } },
    });
  }

  // ─── Cache write (miss path) ────────────────────────────────────────

  /**
   * Validate that a streamed Claude response is structurally sound before
   * caching. Catches truncation, malformed exercise/visualization blocks,
   * and broken completion JSON. Returns true if safe to cache.
   */
  validateContent(content: string): boolean {
    if (!content || content.length < 50) return false;

    // Balanced fenced code blocks
    const fenceCount = (content.match(/```/g) ?? []).length;
    if (fenceCount % 2 !== 0) return false;

    // Each ```exercise:* / ```visualization:* / ```json block must contain
    // at least one balanced JSON object. Bad JSON in a block means the
    // widget will not render — refuse to cache it.
    const fencedBlocks =
      content.match(/```(exercise|visualization|json)[^\n]*\n[\s\S]*?```/g) ??
      [];
    for (const block of fencedBlocks) {
      const inner = block
        .replace(/```(?:exercise|visualization|json)[^\n]*\n/, '')
        .replace(/```$/, '')
        .trim();
      if (!inner) return false;
      // Find the first JSON object — exercise/viz blocks may have surrounding text.
      const firstBrace = inner.indexOf('{');
      if (firstBrace < 0) return false;
      try {
        // Try to parse from first { to matching closing brace
        let depth = 0;
        let end = -1;
        for (let i = firstBrace; i < inner.length; i++) {
          if (inner[i] === '{') depth++;
          else if (inner[i] === '}') {
            depth--;
            if (depth === 0) {
              end = i;
              break;
            }
          }
        }
        if (end < 0) return false;
        JSON.parse(inner.slice(firstBrace, end + 1));
      } catch {
        return false;
      }
    }
    return true;
  }

  async recordMiss(args: RecordMissArgs) {
    if (!this.validateContent(args.assistantContent)) {
      this.logger.warn(
        `Refusing to cache invalid content (contextId=${args.contextId} turn=${args.turnIndex} ` +
          `len=${args.assistantContent.length})`,
      );
      return null;
    }

    const lookupKey = this.computeLookupKey(
      args.parentNodeId,
      args.userMessageHash,
    );

    try {
      const node = await this.prisma.$transaction(async (tx) => {
        const created = await tx.learnConversationNode.upsert({
          where: {
            contextId_lookupKey: { contextId: args.contextId, lookupKey },
          },
          create: {
            contextId: args.contextId,
            parentNodeId: args.parentNodeId,
            lookupKey,
            userMessageHash: args.userMessageHash,
            userMessageSample: args.userMessageSample?.slice(0, 200) ?? null,
            assistantContent: args.assistantContent,
            turnIndex: args.turnIndex,
            inputTokens: args.inputTokens,
            outputTokens: args.outputTokens,
            totalTokens: args.totalTokens,
            modelUsed: args.modelUsed,
          },
          update: {}, // concurrent miss — keep the winner's row
        });

        await tx.learnConversationContext.update({
          where: { id: args.contextId },
          data: { totalNodes: { increment: 1 } },
        });

        return created;
      });
      return node;
    } catch (err) {
      // Not a fatal error — the live user already got their stream from Claude.
      this.logger.error(
        `Failed to record cache miss (contextId=${args.contextId}): ${(err as Error).message}`,
      );
      return null;
    }
  }

  async bumpSessionState(sessionId: string, nodeId: string, isHit: boolean) {
    return this.prisma.learnSessionCacheState.update({
      where: { sessionId },
      data: {
        currentNodeId: nodeId,
        ...(isHit
          ? { hitsThisSession: { increment: 1 } }
          : { missesThisSession: { increment: 1 } }),
      },
    });
  }

  async incrementHit(nodeId: string, contextId: string) {
    await this.prisma.$transaction([
      this.prisma.learnConversationNode.update({
        where: { id: nodeId },
        data: { hitCount: { increment: 1 }, lastHitAt: new Date() },
      }),
      this.prisma.learnConversationContext.update({
        where: { id: contextId },
        data: { totalHits: { increment: 1 } },
      }),
    ]);
  }

  // ─── Replay (cache-hit streaming) ───────────────────────────────────

  /**
   * Yield the cached assistant content as a stream of chunks followed by
   * a usage event. Shape matches AiService.streamWithCustomPrompt so the
   * SSE consumer (chat.service) cannot tell hit from miss.
   *
   * Token counts are replayed from the node's stored generation-time values
   * so credit accounting is identical to a live Claude call.
   */
  async *streamFromNode(node: {
    id: string;
    assistantContent: string;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    modelUsed: string;
  }): AsyncGenerator<StreamEvent> {
    const text = node.assistantContent;
    for (let i = 0; i < text.length; i += REPLAY_CHUNK_SIZE) {
      const chunk = text.slice(i, i + REPLAY_CHUNK_SIZE);
      yield { type: 'chunk', text: chunk };
      if (REPLAY_CHUNK_DELAY_MS > 0) {
        await new Promise((r) => setTimeout(r, REPLAY_CHUNK_DELAY_MS));
      }
    }

    const usage: TokenUsage = {
      inputTokens: node.inputTokens,
      outputTokens: node.outputTokens,
      totalTokens: node.totalTokens,
      model: node.modelUsed || CHAT_MODEL_FALLBACK,
      creditMultiplier: CHAT_CREDIT_MULTIPLIER,
      creditsUsed: node.totalTokens * CHAT_CREDIT_MULTIPLIER,
      // Replay carries no Anthropic prompt-cache info (no Claude call happened).
      cacheCreationInputTokens: 0,
      cacheReadInputTokens: 0,
    };
    yield { type: 'usage', usage };
  }

  // ─── Invalidation ───────────────────────────────────────────────────

  async invalidate(args: {
    scope: CacheInvalidationScope;
    value?: string;
    invalidatedBy?: string;
    reason?: string;
  }): Promise<number> {
    const { scope, value } = args;

    let where: Prisma.LearnConversationContextWhereInput = {};
    let nodeWhere: Prisma.LearnConversationNodeWhereInput | null = null;

    switch (scope) {
      case 'ALL':
        where = {};
        break;
      case 'PROMPT_VERSION':
        if (!value) throw new Error('PROMPT_VERSION scope requires value');
        where = { promptVersion: { version: value } };
        break;
      case 'TOPIC':
        if (!value) throw new Error('TOPIC scope requires value');
        where = { topicSlug: value };
        break;
      case 'TOPIC_LEVEL': {
        if (!value)
          throw new Error(
            'TOPIC_LEVEL scope requires value (format: "slug:LEVEL")',
          );
        const [slug, level] = value.split(':');
        if (!slug || !level)
          throw new Error('TOPIC_LEVEL value must be "slug:LEVEL"');
        where = { topicSlug: slug, level };
        break;
      }
      case 'LANGUAGE':
        if (!value) throw new Error('LANGUAGE scope requires value');
        where = { language: value };
        break;
      case 'CONTEXT':
        if (!value) throw new Error('CONTEXT scope requires value (contextId)');
        where = { id: value };
        break;
      case 'NODE':
        if (!value) throw new Error('NODE scope requires value (nodeId)');
        nodeWhere = { id: value };
        break;
    }

    let rowsAffected = 0;
    if (nodeWhere) {
      const result = await this.prisma.learnConversationNode.deleteMany({
        where: nodeWhere,
      });
      rowsAffected = result.count;
    } else {
      // Delete contexts cascades to nodes and session states.
      const result = await this.prisma.learnConversationContext.deleteMany({
        where,
      });
      rowsAffected = result.count;
    }

    await this.prisma.learnCacheInvalidation.create({
      data: {
        scope,
        scopeValue: value ?? null,
        invalidatedBy: args.invalidatedBy ?? null,
        reason: args.reason ?? null,
        rowsAffected,
      },
    });

    if (scope === 'PROMPT_VERSION') {
      this.promptVersionCache.delete(value!);
    }

    this.logger.log(
      `Cache invalidated scope=${scope} value=${value ?? '-'} rows=${rowsAffected}`,
    );
    return rowsAffected;
  }

  // ─── Stats (admin / telemetry) ──────────────────────────────────────

  async getStatsForTopic(topicSlug: string) {
    const contexts = await this.prisma.learnConversationContext.findMany({
      where: { topicSlug },
      include: { _count: { select: { nodes: true } } },
    });
    const totals = contexts.reduce(
      (acc, c) => {
        acc.contexts += 1;
        acc.totalNodes += c._count.nodes;
        acc.totalHits += c.totalHits;
        return acc;
      },
      { contexts: 0, totalNodes: 0, totalHits: 0 },
    );
    return { topicSlug, ...totals, breakdown: contexts };
  }

  async getOverallStats() {
    const [contexts, nodes, totalHits] = await Promise.all([
      this.prisma.learnConversationContext.count(),
      this.prisma.learnConversationNode.count(),
      this.prisma.learnConversationContext.aggregate({
        _sum: { totalHits: true },
      }),
    ]);
    return {
      contexts,
      nodes,
      totalHits: totalHits._sum.totalHits ?? 0,
    };
  }
}
