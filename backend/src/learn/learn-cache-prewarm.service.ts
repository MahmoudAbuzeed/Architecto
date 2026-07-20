import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService, type TokenUsage } from '../ai/ai.service';
import { buildLanguageInstruction } from '../chat/chat.service';
import {
  LearnCacheService,
  EMPTY_USER_MESSAGE_HASH,
} from './learn-cache.service';
import {
  buildTeachingPrompt,
  LEARN_PROMPT_VERSIONS,
  type PresentationMode,
} from './learn-prompts';
import {
  getTopicBySlug as getTopicConfigBySlug,
  type LearnCategorySlug,
} from './topics.config';

// Match the runtime teaching-turn ceiling (chat.service LEARN_MAX_TOKENS) so a
// pre-warmed ROOT is the same size a live first turn would produce.
const PREWARM_MAX_TOKENS = 8192;

// The learner-level dimension: the same topic is taught differently per assessed
// level and each keys a distinct cache context, so we warm all three.
const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;

export interface PrewarmOptions {
  /** Cap total (topic × level × language × mode) combinations visited per run. */
  maxCombos?: number;
  languages?: string[];
  presentationModes?: PresentationMode[];
  /** Re-author even if a ROOT node already exists (admin/manual use). */
  force?: boolean;
}

export interface PrewarmSummary {
  enabled: boolean;
  combos: number;
  attempted: number;
  generated: number;
  skipped: number;
  failed: number;
}

/**
 * Pre-warms the FIRST (ROOT) turn of a Learn lesson into the DB conversation
 * cache. Every session opens with the user message "Begin", so the ROOT turn is
 * identical across all learners of a (topic, level, language, presentationMode)
 * — the highest-ROI node to cache (100% hit for turn 1). Authored with the
 * standard (Sonnet) model so the shared artifact is the higher-quality one; free
 * learners then replay it at $0.
 *
 * Gated by env LEARN_CACHE_PREWARM=true (the nightly cron no-ops otherwise); the
 * admin trigger can force a run regardless. Cost is bounded by maxCombos and by
 * skipping combinations whose ROOT node is already cached for the active prompt
 * version, so steady-state cost is ~zero (only new topics get authored).
 */
@Injectable()
export class LearnCachePrewarmService {
  private readonly logger = new Logger(LearnCachePrewarmService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly ai: AiService,
    private readonly cache: LearnCacheService,
  ) {}

  async prewarmRootTurns(opts: PrewarmOptions = {}): Promise<PrewarmSummary> {
    const enabled = process.env.LEARN_CACHE_PREWARM === 'true' || !!opts.force;
    const summary: PrewarmSummary = {
      enabled,
      combos: 0,
      attempted: 0,
      generated: 0,
      skipped: 0,
      failed: 0,
    };
    if (!enabled) {
      this.logger.log('Prewarm skipped (LEARN_CACHE_PREWARM not enabled)');
      return summary;
    }

    const maxCombos =
      opts.maxCombos ??
      Number(process.env.LEARN_CACHE_PREWARM_MAX_COMBOS ?? 60);
    const languages = opts.languages ??
      process.env.LEARN_CACHE_PREWARM_LANGS?.split(',')
        .map((s) => s.trim())
        .filter(Boolean) ?? ['en'];
    const presentationModes: PresentationMode[] = opts.presentationModes ?? [
      'adventure',
      'calm',
    ];

    const topics = await this.prisma.learnTopic.findMany({
      where: { isActive: true },
      orderBy: [{ category: 'asc' }, { order: 'asc' }],
      select: {
        slug: true,
        title: true,
        category: true,
        description: true,
        level: true,
        order: true,
        estimatedMinutes: true,
        learningObjectives: true,
      },
    });

    for (const topic of topics) {
      if (summary.combos >= maxCombos) break;
      const cat = topic.category as unknown as LearnCategorySlug;
      const configTopic = getTopicConfigBySlug(topic.slug);
      const topicConfig = {
        slug: topic.slug,
        title: topic.title,
        description: topic.description ?? '',
        level: typeof topic.level === 'string' ? topic.level : 'BEGINNER',
        order: topic.order,
        estimatedMinutes: topic.estimatedMinutes ?? 30,
        learningObjectives: Array.isArray(topic.learningObjectives)
          ? topic.learningObjectives
          : [],
      };
      // Non-personalized narrative (no "previously on" cliffhanger) → the
      // shareable ROOT every learner receives on turn 1.
      const narrative = {
        hook: configTopic?.hook,
        analogy: configTopic?.analogy,
        analogyBreaks: configTopic?.analogyBreaks,
      };

      for (const level of LEVELS) {
        for (const language of languages) {
          for (const mode of presentationModes) {
            if (summary.combos >= maxCombos) break;
            summary.combos++;
            try {
              const ctx = await this.cache.resolveContext({
                promptVersion: LEARN_PROMPT_VERSIONS.TEACHING,
                category: cat,
                topicSlug: topic.slug,
                level,
                language,
                difficulty: null,
                isDeepDive: false,
                isGeneratedTopic: false,
                presentationMode: mode,
              });

              const existing = await this.cache.lookupNode(
                ctx.id,
                null,
                EMPTY_USER_MESSAGE_HASH,
              );
              if (existing && !opts.force) {
                summary.skipped++;
                continue;
              }

              const systemPrompt =
                buildTeachingPrompt(
                  topicConfig,
                  level,
                  cat,
                  undefined,
                  mode,
                  narrative,
                ) + buildLanguageInstruction(language);

              summary.attempted++;
              let buffered = '';
              let usage: TokenUsage | undefined;
              for await (const ev of this.ai.streamWithCustomPrompt(
                { static: systemPrompt, dynamic: '' },
                [{ role: 'user', content: 'Begin' }],
                { useLight: false, maxTokens: PREWARM_MAX_TOKENS },
              )) {
                if (ev.type === 'chunk') buffered += ev.text;
                else if (ev.type === 'usage') usage = ev.usage;
              }

              if (usage && buffered.trim().length > 0) {
                const node = await this.cache.recordMiss({
                  contextId: ctx.id,
                  parentNodeId: null,
                  userMessageHash: EMPTY_USER_MESSAGE_HASH,
                  userMessageSample: null,
                  assistantContent: buffered,
                  turnIndex: 0,
                  inputTokens: usage.inputTokens,
                  outputTokens: usage.outputTokens,
                  totalTokens: usage.totalTokens,
                  modelUsed: usage.model,
                });
                if (node) summary.generated++;
                else summary.failed++; // validateContent rejected it
              } else {
                summary.failed++;
              }
            } catch (err) {
              summary.failed++;
              this.logger.warn(
                `Prewarm failed for ${topic.slug}/${level}/${language}/${mode}: ${
                  (err as Error).message
                }`,
              );
            }
          }
        }
      }
    }

    this.logger.log(`Prewarm run complete: ${JSON.stringify(summary)}`);
    return summary;
  }
}
