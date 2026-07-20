import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  InterviewQuestion,
  LearnCategory,
  LearningTrack,
  Prisma,
  RepAttempt,
  RepSource,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LearnGamificationService } from '../learn/learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { getAllowedBranchesForTracks } from '../common/constants/learning-tracks';
import { CATEGORY_BRANCHES } from '../learn/learn-prompts';
import { RepGradingService } from './rep-grading.service';
import { levelProgress, LevelProgress } from './levels.config';
import {
  allowedDifficulties,
  CATEGORY_GROUPS,
  DAILY_XP,
  DRILL_XP,
  fnv1a,
  FOLLOW_UP_CONSOLATION_XP,
  FOLLOW_UP_XP,
  FREE_DRILL_DAILY_LIMIT,
  groupForCategory,
  RECENT_REPEAT_WINDOW_DAYS,
  scoreLabelFor,
} from './rep.config';
import {
  FollowUpAlreadyAnsweredException,
  RepAlreadyCompletedException,
} from './exceptions/rep.exceptions';
import {
  DrillsQueryDto,
  SubmitAnswerDto,
  SubmitFollowUpDto,
} from './dto/rep.dto';

// UTC day key — the same convention tickGlobalStreak uses, so the streak and
// the daily rep flip over at the same moment.
function utcTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function utcStartOfToday(): Date {
  return new Date(utcTodayStr());
}

function categoriesForTracks(tracks: LearningTrack[]): LearnCategory[] {
  const branches = getAllowedBranchesForTracks(tracks);
  return CATEGORY_BRANCHES.filter((b) => branches.has(b.slug)).flatMap(
    (b) => b.categories,
  ) as LearnCategory[];
}

type DailyRepWithRelations = Prisma.DailyRepGetPayload<{
  include: { question: true; attempt: true };
}>;

const DAILY_INCLUDE = { question: true, attempt: true } as const;

@Injectable()
export class RepService {
  private readonly logger = new Logger(RepService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly grading: RepGradingService,
    private readonly learnGamification: LearnGamificationService,
    private readonly planLimit: PlanLimitService,
  ) {}

  // ─── Home aggregate ─────────────────────────────────────────────────

  async getHome(userId: string) {
    const [daily, streak, level, plan, week] = await Promise.all([
      this.getOrAssignDailyRep(userId),
      this.learnGamification.getGlobalStreak(userId),
      this.getLevelProgress(userId),
      this.planLimit.getUserPlan(userId),
      this.getWeekStrip(userId),
    ]);

    return {
      dailyRep: this.dailyRepPayload(daily),
      streak: {
        current: streak.currentStreak,
        longest: streak.longestStreak,
        activeToday: streak.activeToday,
        freezesAvailable: streak.freezesAvailable,
        week,
      },
      level,
      isPro: plan.price > 0,
    };
  }

  private dailyRepPayload(rep: DailyRepWithRelations) {
    const q = rep.question;
    return {
      repId: rep.id,
      questionSlug: q.slug,
      title: q.title,
      prompt: q.description,
      difficulty: q.difficulty,
      category: q.interviewCategory,
      categoryGroup: groupForCategory(q.interviewCategory),
      estimatedSeconds: q.estimatedMinutes * 60,
      status: rep.attemptId ? ('completed' as const) : ('pending' as const),
      attempt: rep.attempt ? this.attemptPayload(rep.attempt) : null,
    };
  }

  private attemptPayload(attempt: RepAttempt) {
    return {
      attemptId: attempt.id,
      verdict: attempt.verdict,
      score: attempt.score,
      scoreLabel: attempt.scoreLabel,
      covered: attempt.covered,
      missed: attempt.missed,
      xpEarned: attempt.xpEarned,
      followUp:
        attempt.followUpQuestion && !attempt.followUpAnsweredAt
          ? {
              id: attempt.id,
              question: attempt.followUpQuestion,
              xpBonus: FOLLOW_UP_XP,
            }
          : null,
    };
  }

  private async getLevelProgress(userId: string): Promise<LevelProgress> {
    const agg = await this.prisma.learnerProfile.aggregate({
      _sum: { xp: true },
      where: { userId },
    });
    return levelProgress(agg._sum.xp ?? 0);
  }

  private async getWeekStrip(userId: string) {
    const todayStr = utcTodayStr();
    const days: string[] = [];
    const todayMs = new Date(todayStr).getTime();
    for (let i = 6; i >= 0; i--) {
      days.push(new Date(todayMs - i * 86400000).toISOString().slice(0, 10));
    }
    const attempts = await this.prisma.repAttempt.findMany({
      where: { userId, createdAt: { gte: new Date(days[0]) } },
      select: { createdAt: true },
    });
    const doneDays = new Set(
      attempts.map((a) => a.createdAt.toISOString().slice(0, 10)),
    );
    return days.map((date) => ({
      date,
      status: doneDays.has(date)
        ? ('done' as const)
        : date === todayStr
          ? ('today' as const)
          : ('missed' as const),
    }));
  }

  // ─── Daily question assignment ──────────────────────────────────────

  async getOrAssignDailyRep(userId: string): Promise<DailyRepWithRelations> {
    const day = utcStartOfToday();
    const existing = await this.prisma.dailyRep.findUnique({
      where: { userId_day: { userId, day } },
      include: DAILY_INCLUDE,
    });
    if (existing) return existing;
    return this.assignDailyRep(userId, day);
  }

  private async assignDailyRep(
    userId: string,
    day: Date,
  ): Promise<DailyRepWithRelations> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { primaryTrack: true, additionalTracks: true },
    });
    const tracks = [
      ...(user?.primaryTrack ? [user.primaryTrack] : []),
      ...(user?.additionalTracks ?? []),
    ];
    const trackCategories = categoriesForTracks(tracks);

    const [completedCount, recent] = await Promise.all([
      this.prisma.repAttempt.count({ where: { userId } }),
      this.prisma.repAttempt.findMany({
        where: {
          userId,
          createdAt: {
            gte: new Date(Date.now() - RECENT_REPEAT_WINDOW_DAYS * 86400000),
          },
        },
        select: { questionId: true },
        distinct: ['questionId'],
      }),
    ]);
    const excludeIds = recent.map((r) => r.questionId);

    const baseWhere: Prisma.InterviewQuestionWhereInput = {
      isActive: true,
      isCodingQuestion: false,
    };
    const poolSelect = { id: true } as const;
    // Deterministic pick needs a stable ordering — the pool is sorted by slug
    // so the same (userId, day) lands on the same question across calls.
    const poolOrder = { slug: 'asc' as const };

    let pool = await this.prisma.interviewQuestion.findMany({
      where: {
        ...baseWhere,
        difficulty: { in: allowedDifficulties(completedCount) },
        ...(trackCategories.length
          ? { interviewCategory: { in: trackCategories } }
          : {}),
        ...(excludeIds.length ? { id: { notIn: excludeIds } } : {}),
      },
      select: poolSelect,
      orderBy: poolOrder,
    });
    if (pool.length < 10) {
      // Track/difficulty pool too thin — widen to everything not recently seen.
      pool = await this.prisma.interviewQuestion.findMany({
        where: {
          ...baseWhere,
          ...(excludeIds.length ? { id: { notIn: excludeIds } } : {}),
        },
        select: poolSelect,
        orderBy: poolOrder,
      });
    }
    if (pool.length === 0) {
      // Power user answered the whole bank recently — allow repeats.
      pool = await this.prisma.interviewQuestion.findMany({
        where: baseWhere,
        select: poolSelect,
        orderBy: poolOrder,
      });
    }
    if (pool.length === 0) {
      throw new NotFoundException('No interview questions are available yet.');
    }

    const pick =
      pool[fnv1a(`${userId}:${day.toISOString().slice(0, 10)}`) % pool.length];
    try {
      return await this.prisma.dailyRep.create({
        data: { userId, day, questionId: pick.id },
        include: DAILY_INCLUDE,
      });
    } catch (err) {
      // Unique(userId, day) race — another request assigned it first.
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        const raced = await this.prisma.dailyRep.findUnique({
          where: { userId_day: { userId, day } },
          include: DAILY_INCLUDE,
        });
        if (raced) return raced;
      }
      throw err;
    }
  }

  // ─── Answer submission ──────────────────────────────────────────────

  async submitDailyAnswer(userId: string, dto: SubmitAnswerDto) {
    const day = utcStartOfToday();
    const rep = await this.prisma.dailyRep.findUnique({
      where: { userId_day: { userId, day } },
      include: DAILY_INCLUDE,
    });
    if (!rep) {
      throw new NotFoundException(
        "Today's rep hasn't been assigned yet — load the home screen first.",
      );
    }
    if (rep.attemptId && rep.attempt) {
      throw new RepAlreadyCompletedException();
    }
    return this.gradeAndPersist(
      userId,
      rep.question,
      dto,
      RepSource.DAILY,
      rep.id,
    );
  }

  async submitDrillAnswer(userId: string, slug: string, dto: SubmitAnswerDto) {
    const question = await this.prisma.interviewQuestion.findUnique({
      where: { slug },
    });
    if (!question || !question.isActive || question.isCodingQuestion) {
      throw new NotFoundException(`Question "${slug}" not found`);
    }

    const plan = await this.planLimit.getUserPlan(userId);
    if (plan.price === 0) {
      const used = await this.prisma.repAttempt.count({
        where: {
          userId,
          source: RepSource.DRILL,
          createdAt: { gte: utcStartOfToday() },
        },
      });
      if (used >= FREE_DRILL_DAILY_LIMIT) {
        throw new UpgradeRequiredException(
          `You've used today's ${FREE_DRILL_DAILY_LIMIT} free drills. Upgrade to Pro for unlimited drills, or come back tomorrow.`,
        );
      }
    }

    const result = await this.gradeAndPersist(
      userId,
      question,
      dto,
      RepSource.DRILL,
    );
    return { ...result, celebrate: false };
  }

  private async gradeAndPersist(
    userId: string,
    question: InterviewQuestion,
    dto: SubmitAnswerDto,
    source: RepSource,
    dailyRepId?: string,
  ) {
    const grading = await this.grading.gradeAnswer({
      title: question.title,
      description: question.description,
      keyTopics: question.keyTopics,
      interviewerNotes: question.interviewerNotes || undefined,
      transcript: dto.transcript,
      inputMode: dto.inputMode,
      language: dto.language,
    });

    const scoreLabel = scoreLabelFor(grading.score);
    const xpEarned = (source === RepSource.DAILY ? DAILY_XP : DRILL_XP)[
      scoreLabel
    ];

    // Baseline longest streak BEFORE ticking, to detect a new record.
    const prevStreak = await this.learnGamification.getGlobalStreak(userId);

    const attempt = await this.prisma.$transaction(async (tx) => {
      const created = await tx.repAttempt.create({
        data: {
          userId,
          questionId: question.id,
          source,
          language: dto.language ?? 'en',
          inputMode: dto.inputMode,
          transcript: dto.transcript,
          durationSeconds: dto.durationSeconds,
          score: grading.score,
          scoreLabel,
          verdict: grading.verdict,
          covered: grading.covered,
          missed: grading.missed,
          followUpQuestion: grading.followUp,
          xpEarned,
        },
      });

      if (dailyRepId) {
        // Conditional update instead of a blind write: a concurrent submit
        // that won the race leaves count === 0 and this one rolls back.
        const marked = await tx.dailyRep.updateMany({
          where: { id: dailyRepId, attemptId: null },
          data: { attemptId: created.id },
        });
        if (marked.count === 0) {
          throw new RepAlreadyCompletedException();
        }
      }

      // Learn's awardXp uses updateMany, which silently no-ops when the
      // profile row doesn't exist yet — mobile users may have none, so upsert.
      await tx.learnerProfile.upsert({
        where: {
          userId_category: { userId, category: question.interviewCategory },
        },
        create: {
          userId,
          category: question.interviewCategory,
          xp: xpEarned,
          lastActivityAt: new Date(),
        },
        update: { xp: { increment: xpEarned }, lastActivityAt: new Date() },
      });

      return created;
    });

    // Shared global streak (web + mobile). Awaited: the response needs it.
    const streak = await this.learnGamification.tickGlobalStreak(userId);
    const level = await this.getLevelProgress(userId);
    const isNewRecord =
      streak.isNewDay && streak.longestStreak > prevStreak.longestStreak;

    // Usage counter is advisory; don't let it fail the request.
    this.prisma.interviewQuestion
      .update({
        where: { id: question.id },
        data: { usageCount: { increment: 1 } },
      })
      .catch(() => undefined);

    return {
      attemptId: attempt.id,
      verdict: grading.verdict,
      score: grading.score,
      scoreLabel,
      covered: grading.covered,
      missed: grading.missed,
      followUp: grading.followUp
        ? { id: attempt.id, question: grading.followUp, xpBonus: FOLLOW_UP_XP }
        : null,
      xpEarned,
      streak: {
        current: streak.currentStreak,
        longest: streak.longestStreak,
        isNewRecord,
        extendedToday: streak.isNewDay,
        freezeApplied: streak.freezeApplied,
      },
      levelProgress: level,
      celebrate: source === RepSource.DAILY && streak.isNewDay,
    };
  }

  // ─── Follow-up ("redeem yourself") ──────────────────────────────────

  async submitFollowUp(
    userId: string,
    attemptId: string,
    dto: SubmitFollowUpDto,
  ) {
    const attempt = await this.prisma.repAttempt.findUnique({
      where: { id: attemptId },
      include: {
        question: { select: { title: true, interviewCategory: true } },
      },
    });
    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundException('Attempt not found');
    }
    if (!attempt.followUpQuestion) {
      throw new BadRequestException(
        'This attempt has no follow-up question to answer.',
      );
    }
    if (attempt.followUpAnsweredAt) {
      throw new FollowUpAlreadyAnsweredException();
    }

    const result = await this.grading.gradeFollowUp({
      title: attempt.question.title,
      followUpQuestion: attempt.followUpQuestion,
      transcript: dto.transcript,
      inputMode: dto.inputMode,
      language: attempt.language,
    });
    const xpEarned = result.addressed ? FOLLOW_UP_XP : FOLLOW_UP_CONSOLATION_XP;

    await this.prisma.$transaction(async (tx) => {
      // Conditional write defeats a concurrent double-submit.
      const marked = await tx.repAttempt.updateMany({
        where: { id: attemptId, followUpAnsweredAt: null },
        data: {
          followUpTranscript: dto.transcript,
          followUpFeedback: result.feedback,
          followUpXp: xpEarned,
          followUpAnsweredAt: new Date(),
        },
      });
      if (marked.count === 0) {
        throw new FollowUpAlreadyAnsweredException();
      }
      await tx.learnerProfile.upsert({
        where: {
          userId_category: {
            userId,
            category: attempt.question.interviewCategory,
          },
        },
        create: {
          userId,
          category: attempt.question.interviewCategory,
          xp: xpEarned,
          lastActivityAt: new Date(),
        },
        update: { xp: { increment: xpEarned }, lastActivityAt: new Date() },
      });
    });

    return {
      addressed: result.addressed,
      feedback: result.feedback,
      xpEarned,
      levelProgress: await this.getLevelProgress(userId),
    };
  }

  // ─── Drills list ────────────────────────────────────────────────────

  async getDrills(userId: string, query: DrillsQueryDto) {
    const group = query.group ?? 'all';
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;

    const where: Prisma.InterviewQuestionWhereInput = {
      isActive: true,
      isCodingQuestion: false,
      ...(group !== 'all'
        ? { interviewCategory: { in: CATEGORY_GROUPS[group] } }
        : {}),
      ...(query.difficulty ? { difficulty: query.difficulty } : {}),
    };

    const [questions, total, doneRows, plan] = await Promise.all([
      this.prisma.interviewQuestion.findMany({
        where,
        select: {
          id: true,
          slug: true,
          title: true,
          difficulty: true,
          estimatedMinutes: true,
          interviewCategory: true,
        },
        orderBy: { title: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.interviewQuestion.count({ where }),
      this.prisma.repAttempt.findMany({
        where: { userId },
        select: { questionId: true },
        distinct: ['questionId'],
      }),
      this.planLimit.getUserPlan(userId),
    ]);

    const done = new Set(doneRows.map((r) => r.questionId));

    let freeDrillsRemainingToday: number | null = null;
    if (plan.price === 0) {
      const used = await this.prisma.repAttempt.count({
        where: {
          userId,
          source: RepSource.DRILL,
          createdAt: { gte: utcStartOfToday() },
        },
      });
      freeDrillsRemainingToday = Math.max(0, FREE_DRILL_DAILY_LIMIT - used);
    }

    return {
      questions: questions.map((q) => ({
        questionSlug: q.slug,
        title: q.title,
        difficulty: q.difficulty,
        estimatedMinutes: q.estimatedMinutes,
        categoryGroup: groupForCategory(q.interviewCategory),
        done: done.has(q.id),
      })),
      total,
      page,
      limit,
      freeDrillsRemainingToday,
    };
  }

  // ─── Stats ──────────────────────────────────────────────────────────

  async getStats(userId: string) {
    const [agg, drills, streak, level, recentAttempts] = await Promise.all([
      this.prisma.repAttempt.aggregate({
        where: { userId },
        _count: true,
        _avg: { score: true },
        _max: { score: true },
      }),
      this.prisma.repAttempt.count({
        where: { userId, source: RepSource.DRILL },
      }),
      this.learnGamification.getGlobalStreak(userId),
      this.getLevelProgress(userId),
      this.prisma.repAttempt.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 200,
        select: {
          id: true,
          createdAt: true,
          source: true,
          score: true,
          scoreLabel: true,
          xpEarned: true,
          followUpXp: true,
          question: { select: { title: true } },
        },
      }),
    ]);

    const since = Date.now() - 30 * 86400000;
    const history = new Map<
      string,
      { date: string; attempts: number; xpEarned: number; bestScore: number }
    >();
    for (const a of recentAttempts) {
      if (a.createdAt.getTime() < since) continue;
      const date = a.createdAt.toISOString().slice(0, 10);
      const bucket = history.get(date) ?? {
        date,
        attempts: 0,
        xpEarned: 0,
        bestScore: 0,
      };
      bucket.attempts += 1;
      bucket.xpEarned += a.xpEarned + a.followUpXp;
      bucket.bestScore = Math.max(bucket.bestScore, a.score);
      history.set(date, bucket);
    }

    return {
      totals: {
        reps: agg._count,
        drills,
        averageScore: agg._avg.score
          ? Math.round(agg._avg.score * 10) / 10
          : null,
        bestScore: agg._max.score ?? null,
      },
      level,
      streak: {
        current: streak.currentStreak,
        longest: streak.longestStreak,
        freezesAvailable: streak.freezesAvailable,
      },
      history: [...history.values()].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
      recent: recentAttempts.slice(0, 20).map((a) => ({
        attemptId: a.id,
        date: a.createdAt.toISOString(),
        questionTitle: a.question.title,
        source: a.source,
        score: a.score,
        scoreLabel: a.scoreLabel,
        xpEarned: a.xpEarned + a.followUpXp,
      })),
    };
  }

  // ─── TTS text resolution (audio endpoints) ──────────────────────────

  async getDailyAudioText(
    userId: string,
  ): Promise<{ questionId: string; text: string }> {
    const rep = await this.getOrAssignDailyRep(userId);
    return {
      questionId: rep.questionId,
      text: `${rep.question.title}. ${rep.question.description}`,
    };
  }

  async getDrillAudioText(
    slug: string,
  ): Promise<{ questionId: string; text: string }> {
    const question = await this.prisma.interviewQuestion.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        description: true,
        isActive: true,
        isCodingQuestion: true,
      },
    });
    if (!question || !question.isActive || question.isCodingQuestion) {
      throw new NotFoundException(`Question "${slug}" not found`);
    }
    return {
      questionId: question.id,
      text: `${question.title}. ${question.description}`,
    };
  }
}
