import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { SessionMode, SessionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AiService, TokenUsage } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { FreeTierBudgetService } from '../subscription/free-tier-budget.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { getTopicBySlug } from '../learn/topics.config';
import { buildWalkthroughPrompt } from './walkthrough-prompts';
import { StepStreamParser } from './walkthrough.parser';
import {
  Checkpoint,
  WalkthroughAskEvent,
  WalkthroughAudience,
  WalkthroughStep,
  WalkthroughStreamEvent,
} from './walkthrough.types';

// Fair-use guard for the creditless free tier: walkthroughs are generated on
// the light model (Haiku) at no credit cost for free users, so cap how many NEW
// walkthroughs a free user can start per day. Subscribers are exempt. Mirrors
// FREE_LEARN_DAILY_LIMIT (one free walkthrough/day by default). Set <= 0 to
// disable the cap entirely.
const FREE_WALKTHROUGH_DAILY_LIMIT = Number(
  process.env.FREE_WALKTHROUGH_DAILY_LIMIT ?? 1,
);

// Fair-use cap on per-step Q&A ("/ask") for the creditless free tier. Starting a
// walkthrough is capped 1/day, but each one unlocked an UNCAPPED, unthrottled
// Haiku Q&A loop — this bounds it. Subscribers are exempt. Set <= 0 to disable.
const FREE_WALKTHROUGH_ASK_DAILY_LIMIT = Number(
  process.env.FREE_WALKTHROUGH_ASK_DAILY_LIMIT ?? 30,
);

@Injectable()
export class WalkthroughService {
  private readonly logger = new Logger(WalkthroughService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimitService: PlanLimitService,
    private freeTierBudget: FreeTierBudgetService,
  ) {}

  /**
   * Whether this user is on the free tier. Free plans map to the 'light' Learn
   * model tier (Haiku); any paid plan is 'standard' (Sonnet). Walkthrough is a
   * Learn feature, so it follows the same free-tier rules: free users watch on
   * the cheapest model, creditless, while paid users get the full-power model
   * with metered credits. Shared helper keeps model + billing decisions aligned.
   */
  private async isFreeUser(userId: string): Promise<boolean> {
    return (await this.planLimitService.getLearnModelTier(userId)) === 'light';
  }

  /**
   * Fair-use cap for the creditless free tier: limit NEW walkthroughs started
   * per day. Subscribers are exempt. Throws UpgradeRequiredException so the
   * client shows the upgrade prompt rather than a generic error.
   */
  private async assertFreeWalkthroughDailyQuota(userId: string): Promise<void> {
    if (FREE_WALKTHROUGH_DAILY_LIMIT <= 0) return;
    if (!(await this.isFreeUser(userId))) return; // subscribers exempt
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayCount = await this.prisma.designSession.count({
      where: {
        userId,
        mode: SessionMode.WALKTHROUGH,
        createdAt: { gte: startOfDay },
      },
    });
    if (todayCount >= FREE_WALKTHROUGH_DAILY_LIMIT) {
      const limitPhrase =
        FREE_WALKTHROUGH_DAILY_LIMIT === 1
          ? "You've watched today's free walkthrough."
          : `You've reached today's free walkthrough limit (${FREE_WALKTHROUGH_DAILY_LIMIT}).`;
      throw new UpgradeRequiredException(
        `${limitPhrase} Upgrade to Pro for unlimited, full-power walkthroughs, or come back tomorrow.`,
      );
    }
  }

  /**
   * Fair-use cap on free-tier walkthrough Q&A: limit per-step "/ask" calls per
   * day. Each ask is a creditless Haiku call, so without this a single unlocked
   * walkthrough is an unbounded AI surface. Counts WalkthroughAskLog rows for the
   * user since start-of-day. Subscribers are exempt. Enforced BEFORE the AI call.
   */
  private async assertFreeAskDailyQuota(userId: string): Promise<void> {
    if (FREE_WALKTHROUGH_ASK_DAILY_LIMIT <= 0) return;
    if (!(await this.isFreeUser(userId))) return; // subscribers exempt
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayCount = await this.prisma.walkthroughAskLog.count({
      where: { userId, createdAt: { gte: startOfDay } },
    });
    if (todayCount >= FREE_WALKTHROUGH_ASK_DAILY_LIMIT) {
      throw new UpgradeRequiredException(
        `You've used today's free walkthrough questions (${FREE_WALKTHROUGH_ASK_DAILY_LIMIT}). Upgrade to Pro for unlimited Q&A, or come back tomorrow.`,
      );
    }
  }

  async createSession(
    userId: string,
    topicSlug: string,
    audience: WalkthroughAudience,
    language?: string,
  ): Promise<{ sessionId: string }> {
    // Free tier: walkthroughs are creditless (watched on the light model), so
    // instead of a credit-balance gate we apply a daily fair-use cap. Paid tiers
    // pay per generation and must have a positive balance.
    if (await this.isFreeUser(userId)) {
      await this.assertFreeWalkthroughDailyQuota(userId);
    } else {
      await this.creditsService.checkBalance(userId);
    }

    const topic = getTopicBySlug(topicSlug);
    if (!topic) {
      throw new BadRequestException(`Unknown topic: ${topicSlug}`);
    }

    const normalizedLanguage = language || 'en-US';

    const session = await this.prisma.designSession.create({
      data: {
        title: `Walkthrough: ${topic.title}`,
        description: topic.description,
        mode: SessionMode.WALKTHROUGH,
        status: SessionStatus.GENERATING,
        topicSlug,
        language: normalizedLanguage,
        userId,
        walkthrough: {
          create: {
            topicSlug,
            audience,
            status: 'generating',
          },
        },
      },
      select: { id: true },
    });

    this.logger.log(
      `walkthrough.created sessionId=${session.id} userId=${userId} topic=${topicSlug} audience=${audience} language=${normalizedLanguage}`,
    );

    return { sessionId: session.id };
  }

  async getSession(sessionId: string, userId: string) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: {
        walkthrough: {
          include: {
            steps: { orderBy: { stepIndex: 'asc' } },
            attempts: { where: { userId } },
            askLogs: { where: { userId }, orderBy: { createdAt: 'asc' } },
          },
        },
      },
    });
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    if (!session.walkthrough) {
      throw new NotFoundException('Walkthrough not found for this session');
    }
    return {
      id: session.id,
      title: session.title,
      status: session.walkthrough.status,
      topicSlug: session.walkthrough.topicSlug,
      audience: session.walkthrough.audience,
      language: session.language,
      totalSteps: session.walkthrough.totalSteps,
      completedAt: session.walkthrough.completedAt,
      steps: session.walkthrough.steps.map((s) => ({
        stepIndex: s.stepIndex,
        narration: s.narration,
        diagramDelta:
          s.diagramDelta as unknown as WalkthroughStep['diagramDelta'],
        checkpoint: s.checkpoint as unknown as WalkthroughStep['checkpoint'],
      })),
      attempts: session.walkthrough.attempts.map((a) => ({
        stepIndex: a.stepIndex,
        selectedIndex: a.selectedIndex,
        correct: a.correct,
      })),
      askLogs: session.walkthrough.askLogs.map((l) => ({
        id: l.id,
        stepIndex: l.stepIndex,
        question: l.question,
        answer: l.answer,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  }

  /**
   * Stream walkthrough step generation. If the walkthrough already has
   * persisted steps from a prior run, those are replayed first without
   * re-calling Claude, and generation only continues if the walkthrough
   * status is still 'generating'.
   */
  async *streamWalkthrough(
    sessionId: string,
    userId: string,
  ): AsyncGenerator<WalkthroughStreamEvent> {
    const streamStart = Date.now();
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: {
        walkthrough: {
          include: { steps: { orderBy: { stepIndex: 'asc' } } },
        },
      },
    });
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    if (!session.walkthrough) {
      throw new BadRequestException('Session is not a walkthrough');
    }

    const walkthrough = session.walkthrough;

    // Replay already-persisted steps so reconnects don't re-bill Claude.
    for (const persisted of walkthrough.steps) {
      yield {
        type: 'step',
        step: {
          stepIndex: persisted.stepIndex,
          narration: persisted.narration,
          diagramDelta:
            persisted.diagramDelta as unknown as WalkthroughStep['diagramDelta'],
          checkpoint:
            persisted.checkpoint as unknown as WalkthroughStep['checkpoint'],
        },
      };
    }

    if (walkthrough.status === 'completed') {
      const balance = await this.creditsService.getBalance(userId);
      yield {
        type: 'done',
        totalSteps: walkthrough.totalSteps,
        creditsRemaining: balance.credits,
      };
      return;
    }
    if (walkthrough.status === 'failed') {
      yield {
        type: 'error',
        message: 'Walkthrough generation failed previously',
      };
      return;
    }

    // Re-bill guard: a walkthrough still 'generating' but with steps already
    // persisted is a prior attempt that was interrupted mid-stream (client
    // disconnect / aborted SSE). Re-running the generation here would re-bill the
    // full 16K-token Claude call while the unique (walkthroughId, stepIndex)
    // constraint only dedups the DB writes — the actual re-streaming vector. The
    // persisted steps were already replayed above, so mark it failed and stop;
    // the user starts a fresh walkthrough instead of us paying twice. (A brand-new
    // generation has zero persisted steps, so the legitimate first run is
    // unaffected.)
    if (walkthrough.steps.length > 0 && walkthrough.status === 'generating') {
      await this.prisma.walkthrough.update({
        where: { id: walkthrough.id },
        data: { status: 'failed' },
      });
      yield {
        type: 'error',
        message:
          'This walkthrough was interrupted. Please start a new one to continue.',
      };
      return;
    }

    // Fresh generation path. Free users watch on the light model (Haiku),
    // creditless; paid users get the full-power model (Sonnet) and must have a
    // positive balance (charged on actual usage below).
    const freeUser = await this.isFreeUser(userId);
    // Paid subscriber over their fair-use ceiling → generate on Haiku (below),
    // never blocked; free users are never "degraded".
    const degraded = freeUser
      ? false
      : await this.planLimitService.isDegraded(userId);
    if (!freeUser) {
      await this.creditsService.checkBalance(userId);
    } else if (!(await this.freeTierBudget.canSpend())) {
      // Free live-AI budget fuse: generating a walkthrough is a live Haiku call.
      // Already-generated walkthroughs still replay (handled above); only NEW
      // generations are blocked once the monthly free budget is spent.
      yield {
        type: 'error',
        message:
          'Free AI is at capacity for this month. Upgrade to Pro for unlimited walkthroughs, or come back next month.',
      };
      return;
    }

    const topic = getTopicBySlug(walkthrough.topicSlug);
    if (!topic) {
      yield {
        type: 'error',
        message: `Unknown topic: ${walkthrough.topicSlug}`,
      };
      return;
    }

    const audience = walkthrough.audience as WalkthroughAudience;
    const systemPrompt = buildWalkthroughPrompt({
      topic,
      audience,
      languageCode: session.language,
    });
    const parser = new StepStreamParser();
    let parseErrorCount = 0;
    let firstStepAt: number | null = null;

    this.logger.log(
      `walkthrough.stream.start sessionId=${sessionId} topic=${walkthrough.topicSlug} audience=${audience} language=${session.language}`,
    );

    // Accumulated node IDs across all steps. Seeded from already-persisted
    // steps so reconnects maintain cross-step edge integrity.
    const nodeIds = new Set<string>();
    for (const persisted of walkthrough.steps) {
      const delta = persisted.diagramDelta as unknown as {
        addNodes?: Array<{ id?: string }>;
      } | null;
      for (const n of delta?.addNodes ?? []) {
        if (typeof n?.id === 'string') nodeIds.add(n.id);
      }
    }

    let stepsEmitted = walkthrough.steps.length;
    let tokenUsage: TokenUsage | undefined;
    let streamFailed = false;

    try {
      // Hard ceiling on output tokens so a runaway generation can't silently
      // drain a user's credit balance. Sized for 24 dense steps (~180 words
      // each) + JSON structure + diagram deltas + checkpoints ≈ ~12-16k tokens
      // in practice, with headroom. Credit deduction still uses actual usage,
      // this only bounds the worst case.
      const WALKTHROUGH_MAX_TOKENS = 16000;
      // Pass the prompt as a 1h-cached `static` block (was a plain string →
      // 5-min ephemeral). buildWalkthroughPrompt is deterministic for a given
      // topic+audience+language, so concurrent viewers of a popular topic reuse
      // the same warm cache within the hour at ~10% of input price.
      const stream = this.aiService.streamWithCustomPrompt(
        { static: systemPrompt, dynamic: '' },
        [{ role: 'user', content: 'Begin the walkthrough.' }],
        { maxTokens: WALKTHROUGH_MAX_TOKENS, useLight: freeUser || degraded },
      );

      for await (const event of stream) {
        if (event.type === 'chunk') {
          const results = parser.feed(event.text);
          for (const result of results) {
            if (!result.ok) {
              parseErrorCount++;
              this.logger.warn(
                `walkthrough.parse.error sessionId=${sessionId} reason="${result.error}"`,
              );
              continue;
            }
            if (firstStepAt === null) {
              firstStepAt = Date.now();
              this.logger.log(
                `walkthrough.stream.firstStep sessionId=${sessionId} ttfb_ms=${firstStepAt - streamStart}`,
              );
            }
            const step = this.sanitizeStepDiagram(
              result.step,
              nodeIds,
              sessionId,
            );
            // Persist before emitting so reconnects resume consistently.
            try {
              await this.prisma.walkthroughStep.create({
                data: {
                  walkthroughId: walkthrough.id,
                  stepIndex: step.stepIndex,
                  narration: step.narration,
                  diagramDelta: (step.diagramDelta as object) ?? undefined,
                  checkpoint: (step.checkpoint as object) ?? undefined,
                },
              });
            } catch (err) {
              // Unique constraint on (walkthroughId, stepIndex) — treat as idempotent.
              this.logger.warn(
                `Step ${step.stepIndex} already persisted for walkthrough ${walkthrough.id}: ${(err as Error).message}`,
              );
              continue;
            }
            stepsEmitted++;
            yield { type: 'step', step };
          }
        } else if (event.type === 'usage') {
          tokenUsage = event.usage;
        }
      }
      parser.flush();
    } catch (err) {
      streamFailed = true;
      this.logger.error(
        `walkthrough.stream.error sessionId=${sessionId} message="${(err as Error).message}" duration_ms=${Date.now() - streamStart}`,
      );
      await this.prisma.walkthrough.update({
        where: { id: walkthrough.id },
        data: { status: 'failed' },
      });
      yield {
        type: 'error',
        message: 'Failed to generate walkthrough. Please try again.',
      };
      return;
    }

    if (stepsEmitted === 0) {
      await this.prisma.walkthrough.update({
        where: { id: walkthrough.id },
        data: { status: 'failed' },
      });
      yield {
        type: 'error',
        message: 'Walkthrough generation produced no usable steps.',
      };
      return;
    }

    // Deduct credits based on actual token usage, matching chat pattern. Free
    // users watch creditlessly (light model) — skip deduction entirely and just
    // report their unchanged balance so the client never trips the out-of-credits
    // modal.
    let creditsRemaining = 0;
    if (freeUser) {
      // Free generation was a live Haiku call — bill the global free-tier budget
      // (paid users are metered via credits below instead).
      if (tokenUsage && !streamFailed) {
        await this.freeTierBudget.record(
          tokenUsage.model,
          tokenUsage.inputTokens,
          tokenUsage.outputTokens,
        );
      }
      const balance = await this.creditsService.getBalance(userId);
      creditsRemaining = balance.credits;
    } else if (tokenUsage && !streamFailed) {
      creditsRemaining = await this.creditsService.deductCredits(
        userId,
        tokenUsage.creditsUsed,
        {
          feature: 'walkthrough_generate',
          sessionId,
          walkthroughId: walkthrough.id,
          topicSlug: walkthrough.topicSlug,
          audience,
          inputTokens: tokenUsage.inputTokens,
          outputTokens: tokenUsage.outputTokens,
          model: tokenUsage.model,
        },
      );
    } else {
      const balance = await this.creditsService.getBalance(userId);
      creditsRemaining = balance.credits;
    }

    await this.prisma.walkthrough.update({
      where: { id: walkthrough.id },
      data: {
        status: 'completed',
        totalSteps: stepsEmitted,
        completedAt: new Date(),
      },
    });
    await this.prisma.designSession.update({
      where: { id: sessionId },
      data: { status: SessionStatus.COMPLETED },
    });

    this.logger.log(
      `walkthrough.stream.done sessionId=${sessionId} steps=${stepsEmitted} parseErrors=${parseErrorCount} ` +
        `duration_ms=${Date.now() - streamStart} ttfb_ms=${firstStepAt ? firstStepAt - streamStart : -1} ` +
        `creditsUsed=${tokenUsage?.creditsUsed ?? 0} inputTokens=${tokenUsage?.inputTokens ?? 0} outputTokens=${tokenUsage?.outputTokens ?? 0}`,
    );

    yield {
      type: 'done',
      totalSteps: stepsEmitted,
      creditsRemaining,
      fairUseDegraded: degraded,
    };
  }

  async submitCheckpoint(
    sessionId: string,
    userId: string,
    stepIndex: number,
    selectedIndex: number,
  ) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: { walkthrough: true },
    });
    if (!session || !session.walkthrough) {
      throw new NotFoundException('Walkthrough not found');
    }
    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    const step = await this.prisma.walkthroughStep.findUnique({
      where: {
        walkthroughId_stepIndex: {
          walkthroughId: session.walkthrough.id,
          stepIndex,
        },
      },
    });
    if (!step || !step.checkpoint) {
      throw new NotFoundException('Checkpoint not found at this step');
    }
    const checkpoint = step.checkpoint as unknown as Checkpoint;
    const correct = checkpoint.correctIndex === selectedIndex;

    await this.prisma.walkthroughCheckpointAttempt.create({
      data: {
        walkthroughId: session.walkthrough.id,
        userId,
        stepIndex,
        selectedIndex,
        correct,
      },
    });

    this.logger.log(
      `walkthrough.checkpoint.attempt sessionId=${sessionId} stepIndex=${stepIndex} correct=${correct}`,
    );

    return {
      correct,
      correctIndex: checkpoint.correctIndex,
      explanation: checkpoint.explanation,
    };
  }

  /**
   * Stream a contextual answer to a learner's question about the current
   * walkthrough step. The prompt grounds Claude in the topic, the narrations
   * the learner has seen up to this step, and the current step text — so
   * answers stay on-topic and don't invent content outside the walkthrough.
   */
  async *askAboutStep(
    sessionId: string,
    userId: string,
    stepIndex: number,
    question: string,
  ): AsyncGenerator<WalkthroughAskEvent> {
    const askStart = Date.now();
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: {
        walkthrough: {
          include: { steps: { orderBy: { stepIndex: 'asc' } } },
        },
      },
    });
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    if (!session.walkthrough) {
      throw new BadRequestException('Session is not a walkthrough');
    }

    // Free users ask questions creditlessly (Haiku, same as everyone); paid
    // users are metered and need a positive balance. Free asks are creditless but
    // capped per day so one unlocked walkthrough isn't an unbounded Q&A surface.
    const freeUser = await this.isFreeUser(userId);
    if (!freeUser) {
      await this.creditsService.checkBalance(userId);
    } else {
      await this.assertFreeAskDailyQuota(userId);
      if (!(await this.freeTierBudget.canSpend())) {
        // Free live-AI budget fuse — each ask is a live Haiku call.
        yield {
          type: 'error',
          message:
            'Free AI is at capacity for this month. Upgrade to Pro for unlimited Q&A, or come back next month.',
        };
        return;
      }
    }

    const topic = getTopicBySlug(session.walkthrough.topicSlug);
    if (!topic) {
      yield {
        type: 'error',
        message: `Unknown topic: ${session.walkthrough.topicSlug}`,
      };
      return;
    }

    const steps = session.walkthrough.steps;
    const currentStep = steps.find((s) => s.stepIndex === stepIndex);
    if (!currentStep) {
      yield { type: 'error', message: `Step ${stepIndex} not found` };
      return;
    }

    const priorNarrations = steps
      .filter((s) => s.stepIndex <= stepIndex)
      .map((s) => `Step ${s.stepIndex + 1}: ${s.narration}`)
      .join('\n\n');

    const systemPrompt = `You are a helpful tutor embedded inside an Architecto
walkthrough. The learner is watching an interactive lesson and has paused to
ask a question about the current step.

## Walkthrough topic
Title: ${topic.title}
Description: ${topic.description}

## Narrations the learner has heard so far
${priorNarrations}

## The step they are currently on
"${currentStep.narration}"

## How to answer
- Stay grounded in the topic and the current step. Don't invent content
  outside the walkthrough's scope.
- Be concise — aim for 2 to 5 short sentences.
- Plain text only. No markdown, no code blocks, no emoji, no bullet lists.
- If the learner's question is off-topic, politely redirect them back to
  the walkthrough in one sentence.
- Never produce \`<<STEP>>\` blocks or JSON — this is a conversational
  answer, not a new walkthrough step.`;

    this.logger.log(
      `walkthrough.ask.start sessionId=${sessionId} stepIndex=${stepIndex} question="${question.slice(0, 80)}"`,
    );

    let fullAnswer = '';
    let tokenUsage: TokenUsage | undefined;

    try {
      // Per-step Q&A: prompt is highly dynamic (grows with prior narrations) so
      // caching adds little; answer is 2–5 sentences, so cap output tightly as a
      // runaway guardrail (Haiku, billed on actual tokens regardless).
      const stream = this.aiService.streamWithCustomPrompt(
        systemPrompt,
        [{ role: 'user', content: question }],
        { useLight: true, maxTokens: 1024 },
      );

      for await (const event of stream) {
        if (event.type === 'chunk') {
          fullAnswer += event.text;
          yield { type: 'chunk', content: event.text };
        } else if (event.type === 'usage') {
          tokenUsage = event.usage;
        }
      }
    } catch (err) {
      this.logger.error(
        `walkthrough.ask.error sessionId=${sessionId} stepIndex=${stepIndex} message="${(err as Error).message}"`,
      );
      yield { type: 'error', message: 'Failed to answer. Please try again.' };
      return;
    }

    if (!fullAnswer.trim()) {
      yield { type: 'error', message: 'No answer was generated.' };
      return;
    }

    // Persist the Q&A so it shows up on the next session reload and the
    // user has a record of everything they asked during the walkthrough.
    const askLog = await this.prisma.walkthroughAskLog.create({
      data: {
        walkthroughId: session.walkthrough.id,
        userId,
        stepIndex,
        question,
        answer: fullAnswer.trim(),
      },
    });

    let creditsRemaining = 0;
    if (freeUser) {
      // Free ask was a live Haiku call — bill the global free-tier budget.
      if (tokenUsage) {
        await this.freeTierBudget.record(
          tokenUsage.model,
          tokenUsage.inputTokens,
          tokenUsage.outputTokens,
        );
      }
      const balance = await this.creditsService.getBalance(userId);
      creditsRemaining = balance.credits;
    } else if (tokenUsage) {
      creditsRemaining = await this.creditsService.deductCredits(
        userId,
        tokenUsage.creditsUsed,
        {
          feature: 'walkthrough_ask',
          sessionId,
          walkthroughId: session.walkthrough.id,
          kind: 'walkthrough.ask',
          stepIndex,
          inputTokens: tokenUsage.inputTokens,
          outputTokens: tokenUsage.outputTokens,
          model: tokenUsage.model,
        },
      );
    } else {
      const balance = await this.creditsService.getBalance(userId);
      creditsRemaining = balance.credits;
    }

    this.logger.log(
      `walkthrough.ask.done sessionId=${sessionId} stepIndex=${stepIndex} duration_ms=${Date.now() - askStart} creditsUsed=${tokenUsage?.creditsUsed ?? 0}`,
    );

    yield {
      type: 'done',
      creditsRemaining,
      logId: askLog.id,
      createdAt: askLog.createdAt.toISOString(),
    };
  }

  /**
   * Sanitize a parsed step's diagram delta against the accumulated node-ID
   * set. Mutates the provided set with any newly-added IDs. Drops edges that
   * reference unknown IDs, drops highlight IDs that don't exist, and drops
   * duplicate node IDs. Never rejects a step outright — diagram issues should
   * not block narration.
   */
  private sanitizeStepDiagram(
    step: WalkthroughStep,
    nodeIds: Set<string>,
    sessionId: string,
  ): WalkthroughStep {
    if (!step.diagramDelta) return step;

    const delta = step.diagramDelta;
    const cleanNodes = (delta.addNodes ?? []).filter((n) => {
      if (nodeIds.has(n.id)) {
        this.logger.warn(
          `Session ${sessionId} step ${step.stepIndex}: dropping duplicate node id "${n.id}"`,
        );
        return false;
      }
      nodeIds.add(n.id);
      return true;
    });

    const cleanEdges = (delta.addEdges ?? []).filter((e) => {
      if (!nodeIds.has(e.source) || !nodeIds.has(e.target)) {
        this.logger.warn(
          `Session ${sessionId} step ${step.stepIndex}: dropping edge ${e.source}->${e.target} (unknown node)`,
        );
        return false;
      }
      return true;
    });

    const cleanHighlights = (delta.highlightNodes ?? []).filter((id) =>
      nodeIds.has(id),
    );

    return {
      ...step,
      diagramDelta: {
        ...(cleanNodes.length > 0 ? { addNodes: cleanNodes } : {}),
        ...(cleanEdges.length > 0 ? { addEdges: cleanEdges } : {}),
        ...(cleanHighlights.length > 0
          ? { highlightNodes: cleanHighlights }
          : {}),
      },
    };
  }
}
