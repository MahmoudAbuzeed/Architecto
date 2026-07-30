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
  RepAttemptStatus,
  RepProbe,
  RepSource,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LearnGamificationService } from '../learn/learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { getAllowedBranchesForTracks } from '../common/constants/learning-tracks';
import { CATEGORY_BRANCHES, CATEGORY_META } from '../learn/learn-prompts';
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
  FREE_MAX_PROBES,
  groupForCategory,
  MAX_PROBES,
  PROBE_CONSOLATION_XP,
  PROBE_SESSION_TTL_HOURS,
  PROBE_TRIGGER_SCORE,
  PROBE_XP,
  RECENT_REPEAT_WINDOW_DAYS,
  REP_TARGET_SECONDS,
  scoreLabelFor,
  SESSION_MASTERY_BONUS_XP,
  trackMeta,
} from './rep.config';
import {
  FollowUpAlreadyAnsweredException,
  ProbeAlreadyAnsweredException,
  RepAlreadyCompletedException,
  RepSessionCompleteException,
  RepSessionExpiredException,
} from './exceptions/rep.exceptions';
import {
  DrillsQueryDto,
  SubmitAnswerDto,
  SubmitFollowUpDto,
  SubmitProbeDto,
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

function probeSessionCutoff(): Date {
  return new Date(Date.now() - PROBE_SESSION_TTL_HOURS * 3600000);
}

const DAILY_INCLUDE = {
  question: true,
  attempt: { include: { probes: { orderBy: { index: 'asc' } } } },
} as const satisfies Prisma.DailyRepInclude;

type DailyRepWithRelations = Prisma.DailyRepGetPayload<{
  include: typeof DAILY_INCLUDE;
}>;

type RepAttemptWithProbes = RepAttempt & { probes?: RepProbe[] };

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
    const [daily, streak, level, plan, week, continueTrack] = await Promise.all(
      [
        this.getOrAssignDailyRep(userId),
        this.learnGamification.getGlobalStreak(userId),
        this.getLevelProgress(userId),
        this.planLimit.getUserPlan(userId),
        this.getWeekStrip(userId),
        this.getContinueTrack(userId),
      ],
    );

    if (daily.attempt) {
      daily.attempt = await this.finalizeIfStale(daily.attempt);
    }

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
      continueTrack,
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
      estimatedSeconds: REP_TARGET_SECONDS,
      status: rep.attemptId ? ('completed' as const) : ('pending' as const),
      attempt: rep.attempt ? this.attemptPayload(rep.attempt) : null,
    };
  }

  private attemptPayload(attempt: RepAttemptWithProbes) {
    const probes = attempt.probes ?? [];
    const openProbe = probes.find((p) => !p.answeredAt) ?? null;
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
      // Only probing attempts carry a session block; legacy single-shot
      // payloads stay byte-identical (no key at all).
      ...(attempt.maxProbes > 0
        ? {
            session: {
              status:
                attempt.status === RepAttemptStatus.PROBING
                  ? ('probing' as const)
                  : ('complete' as const),
              probesUsed: probes.filter((p) => p.answeredAt).length,
              maxProbes: attempt.maxProbes,
              // Same shape as the answer/probe responses' `probe` so a mid-probe
              // daily can be fed straight into the client's probe-turn machinery.
              probe:
                attempt.status === RepAttemptStatus.PROBING && openProbe
                  ? {
                      index: openProbe.index,
                      question: openProbe.question,
                      targetGap: openProbe.targetGap,
                    }
                  : null,
              finalScore: attempt.finalScore,
              finalVerdict: attempt.finalVerdict,
            },
          }
        : {}),
    };
  }

  // Lazily freeze a probing session that outlived its TTL: the initial answer
  // becomes the final result. updateMany + re-read keeps it race-safe against
  // a concurrent probe submit or another home load.
  private async finalizeIfStale<T extends RepAttemptWithProbes>(
    attempt: T,
  ): Promise<T> {
    if (
      attempt.status !== RepAttemptStatus.PROBING ||
      attempt.createdAt.getTime() >= probeSessionCutoff().getTime()
    ) {
      return attempt;
    }
    await this.prisma.repAttempt.updateMany({
      where: {
        id: attempt.id,
        status: RepAttemptStatus.PROBING,
        createdAt: { lt: probeSessionCutoff() },
      },
      data: {
        status: RepAttemptStatus.COMPLETED,
        // Keep whatever answered probes already improved; only fall back to the
        // initial answer when no probe was ever graded.
        finalScore: attempt.finalScore ?? attempt.score,
        finalVerdict: attempt.finalVerdict ?? attempt.verdict,
        completedAt: new Date(),
      },
    });
    const fresh = await this.prisma.repAttempt.findUnique({
      where: { id: attempt.id },
      include: { probes: { orderBy: { index: 'asc' } } },
    });
    return (fresh as T | null) ?? attempt;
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

  // ─── Tracks catalog (mobile Learn tab) ──────────────────────────────

  private static percent(completed: number, total: number): number {
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }

  async getTracks(userId: string) {
    const [user, profiles, topicGroups, questionGroups] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { primaryTrack: true, additionalTracks: true },
      }),
      this.prisma.learnerProfile.findMany({
        where: { userId },
        select: { category: true, completedTopics: true },
      }),
      this.prisma.learnTopic.groupBy({
        by: ['category'],
        where: { isActive: true },
        _count: true,
      }),
      this.prisma.interviewQuestion.groupBy({
        by: ['interviewCategory'],
        where: { isActive: true, isCodingQuestion: false },
        _count: true,
      }),
    ]);

    const topicTotals = new Map(topicGroups.map((g) => [g.category, g._count]));
    const drillCounts = new Map(
      questionGroups.map((g) => [g.interviewCategory, g._count]),
    );
    const completedCounts = new Map(
      profiles.map((p) => [p.category, p.completedTopics.length]),
    );
    const additional = new Set(user?.additionalTracks ?? []);

    // Each track folds ONLY its own branch's categories — FUNDAMENTALS is a
    // row of its own, not blended into every other track.
    const tracks = Object.values(LearningTrack).map((track) => {
      const meta = trackMeta(track);
      let topicsTotal = 0;
      let topicsCompleted = 0;
      let drillCount = 0;
      for (const category of meta.categories) {
        topicsTotal += topicTotals.get(category) ?? 0;
        topicsCompleted += completedCounts.get(category) ?? 0;
        drillCount += drillCounts.get(category) ?? 0;
      }
      return {
        track,
        label: meta.label,
        icon: meta.icon,
        hex: meta.hex,
        isPrimary: user?.primaryTrack === track,
        isAdditional: additional.has(track),
        topicsCompleted,
        topicsTotal,
        percentComplete: RepService.percent(topicsCompleted, topicsTotal),
        drillCount,
      };
    });

    return {
      primaryTrack: user?.primaryTrack ?? null,
      additionalTracks: user?.additionalTracks ?? [],
      tracks,
    };
  }

  async getTrackDetail(userId: string, track: LearningTrack) {
    const meta = trackMeta(track);
    const categories = meta.categories;

    const [profiles, topicGroups, questionGroups, answered] = await Promise.all(
      [
        this.prisma.learnerProfile.findMany({
          where: { userId, category: { in: categories } },
          select: {
            category: true,
            completedTopics: true,
            currentTopicSlug: true,
          },
        }),
        this.prisma.learnTopic.groupBy({
          by: ['category'],
          where: { isActive: true, category: { in: categories } },
          _count: true,
        }),
        this.prisma.interviewQuestion.groupBy({
          by: ['interviewCategory'],
          where: {
            isActive: true,
            isCodingQuestion: false,
            interviewCategory: { in: categories },
          },
          _count: true,
        }),
        // Distinct answered questions, tagged with their category, so
        // drillsDone counts a re-drilled question once.
        this.prisma.repAttempt.findMany({
          where: {
            userId,
            question: { interviewCategory: { in: categories } },
          },
          select: {
            questionId: true,
            question: { select: { interviewCategory: true } },
          },
          distinct: ['questionId'],
        }),
      ],
    );

    const topicTotals = new Map(topicGroups.map((g) => [g.category, g._count]));
    const drillCounts = new Map(
      questionGroups.map((g) => [g.interviewCategory, g._count]),
    );
    const profileByCategory = new Map(profiles.map((p) => [p.category, p]));
    const drillsDoneByCategory = new Map<LearnCategory, number>();
    for (const row of answered) {
      const category = row.question.interviewCategory;
      drillsDoneByCategory.set(
        category,
        (drillsDoneByCategory.get(category) ?? 0) + 1,
      );
    }

    let topicsTotal = 0;
    let topicsCompleted = 0;
    const categoryRows = categories.map((slug) => {
      const catMeta = CATEGORY_META[slug];
      const profile = profileByCategory.get(slug);
      const catTotal = topicTotals.get(slug) ?? 0;
      const catCompleted = profile?.completedTopics.length ?? 0;
      topicsTotal += catTotal;
      topicsCompleted += catCompleted;
      return {
        slug,
        name: catMeta?.name ?? slug,
        icon: catMeta?.icon ?? 'BookOpen',
        topicsTotal: catTotal,
        topicsCompleted: catCompleted,
        percentComplete: RepService.percent(catCompleted, catTotal),
        currentTopicSlug: profile?.currentTopicSlug ?? null,
        drillCount: drillCounts.get(slug) ?? 0,
        drillsDone: drillsDoneByCategory.get(slug) ?? 0,
      };
    });

    return {
      track,
      label: meta.label,
      icon: meta.icon,
      hex: meta.hex,
      topicsCompleted,
      topicsTotal,
      percentComplete: RepService.percent(topicsCompleted, topicsTotal),
      categories: categoryRows,
    };
  }

  // Home "continue your track" block: where the user left off on their
  // primary track plus the next unanswered drill in that spot.
  private async getContinueTrack(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { primaryTrack: true },
    });
    if (!user?.primaryTrack) return null;

    const track = user.primaryTrack;
    const meta = trackMeta(track);
    const categories = meta.categories;

    const [profiles, topicGroups] = await Promise.all([
      this.prisma.learnerProfile.findMany({
        where: { userId, category: { in: categories } },
        select: {
          category: true,
          completedTopics: true,
          currentTopicSlug: true,
          lastActivityAt: true,
        },
      }),
      this.prisma.learnTopic.groupBy({
        by: ['category'],
        where: { isActive: true, category: { in: categories } },
        _count: true,
      }),
    ]);

    const topicsTotal = topicGroups.reduce((sum, g) => sum + g._count, 0);
    const topicsCompleted = profiles.reduce(
      (sum, p) => sum + p.completedTopics.length,
      0,
    );

    // Current topic: the most recently active in-progress category wins;
    // otherwise the first uncompleted active topic across the branch.
    let currentTopic: {
      slug: string;
      title: string;
      category: LearnCategory;
    } | null = null;
    const inProgress = profiles
      .filter((p) => p.currentTopicSlug)
      .sort(
        (a, b) =>
          (b.lastActivityAt?.getTime() ?? 0) -
          (a.lastActivityAt?.getTime() ?? 0),
      );
    if (inProgress.length > 0) {
      const topic = await this.prisma.learnTopic.findUnique({
        where: { slug: inProgress[0].currentTopicSlug! },
        select: { slug: true, title: true, category: true, isActive: true },
      });
      if (topic?.isActive) {
        currentTopic = {
          slug: topic.slug,
          title: topic.title,
          category: topic.category,
        };
      }
    }
    if (!currentTopic) {
      const completed = profiles.flatMap((p) => p.completedTopics);
      const topic = await this.prisma.learnTopic.findFirst({
        where: {
          isActive: true,
          category: { in: categories },
          ...(completed.length ? { slug: { notIn: completed } } : {}),
        },
        orderBy: [{ level: 'asc' }, { order: 'asc' }],
        select: { slug: true, title: true, category: true },
      });
      if (topic) currentTopic = topic;
    }

    // Next drill: first unanswered active non-coding question in the current
    // topic's category (same ordering the drill list uses).
    let nextDrill: {
      questionSlug: string;
      title: string;
      prompt: string;
      difficulty: string;
      category: LearnCategory;
    } | null = null;
    if (currentTopic) {
      const answered = await this.prisma.repAttempt.findMany({
        where: {
          userId,
          question: { interviewCategory: currentTopic.category },
        },
        select: { questionId: true },
        distinct: ['questionId'],
      });
      const question = await this.prisma.interviewQuestion.findFirst({
        where: {
          isActive: true,
          isCodingQuestion: false,
          interviewCategory: currentTopic.category,
          ...(answered.length
            ? { id: { notIn: answered.map((a) => a.questionId) } }
            : {}),
        },
        orderBy: { title: 'asc' },
        select: {
          slug: true,
          title: true,
          description: true,
          difficulty: true,
          interviewCategory: true,
        },
      });
      if (question) {
        nextDrill = {
          questionSlug: question.slug,
          title: question.title,
          prompt: question.description,
          difficulty: question.difficulty,
          category: question.interviewCategory,
        };
      }
    }

    return {
      track,
      label: meta.label,
      icon: meta.icon,
      hex: meta.hex,
      topicsCompleted,
      topicsTotal,
      percentComplete: RepService.percent(topicsCompleted, topicsTotal),
      currentTopic,
      nextDrill,
    };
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

    // Opt-in probing: a weak first answer opens a session of targeted probes
    // instead of finishing. XP/streak/daily marking still land NOW, on this
    // first answer — an abandoned session never holds a streak hostage.
    // (grading.followUp is probe #1's question; without one there is nothing
    // to ask, so the session degrades gracefully to complete.)
    const wantsProbing = dto.probing === true;
    const shouldProbe =
      wantsProbing &&
      (grading.score < PROBE_TRIGGER_SCORE || grading.missed.length > 0) &&
      !!grading.followUp;

    let maxProbes = 0;
    if (shouldProbe) {
      // Same free/paid split the drill limit uses.
      const plan = await this.planLimit.getUserPlan(userId);
      const planMax = plan.price > 0 ? MAX_PROBES : FREE_MAX_PROBES;
      maxProbes = Math.min(planMax, Math.max(1, grading.missed.length));
    }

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
          // Probing sessions replace the legacy follow-up flow entirely.
          followUpQuestion: wantsProbing ? null : grading.followUp,
          xpEarned,
          ...(wantsProbing
            ? shouldProbe
              ? { status: RepAttemptStatus.PROBING, maxProbes }
              : {
                  status: RepAttemptStatus.COMPLETED,
                  completedAt: new Date(),
                }
            : {}),
        },
      });

      if (shouldProbe) {
        await tx.repProbe.create({
          data: {
            attemptId: created.id,
            index: 1,
            question: grading.followUp!,
            targetGap: grading.missed[0] ?? null,
          },
        });
      }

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
      followUp:
        !wantsProbing && grading.followUp
          ? {
              id: attempt.id,
              question: grading.followUp,
              xpBonus: FOLLOW_UP_XP,
            }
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
      // Legacy (non-probing) requests stay byte-identical: no session key.
      ...(wantsProbing
        ? {
            session: shouldProbe
              ? {
                  status: 'probing' as const,
                  probesUsed: 0,
                  maxProbes,
                  probe: {
                    index: 1,
                    question: grading.followUp!,
                    targetGap: grading.missed[0] ?? null,
                  },
                }
              : {
                  status: 'complete' as const,
                  probesUsed: 0,
                  maxProbes: 0,
                  probe: null,
                },
          }
        : {}),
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

  // ─── Probing session ("close the gaps") ─────────────────────────────

  async submitProbe(userId: string, attemptId: string, dto: SubmitProbeDto) {
    const attempt = await this.prisma.repAttempt.findUnique({
      where: { id: attemptId },
      include: {
        probes: { orderBy: { index: 'asc' } },
        question: {
          select: { title: true, keyTopics: true, interviewCategory: true },
        },
      },
    });
    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundException('Attempt not found');
    }
    if (attempt.status !== RepAttemptStatus.PROBING) {
      throw new RepSessionCompleteException();
    }
    if (attempt.createdAt.getTime() < probeSessionCutoff().getTime()) {
      // Session outlived its TTL — freeze it on the initial result and tell
      // the client (clients re-fetch /rep/home for the frozen session block).
      const finalized = await this.finalizeIfStale(attempt);
      const score = finalized.finalScore ?? attempt.score;
      throw new RepSessionExpiredException({
        score,
        scoreLabel: scoreLabelFor(score),
        verdict: finalized.finalVerdict ?? attempt.verdict,
      });
    }

    const answeredProbes = attempt.probes.filter((p) => p.answeredAt);
    const openProbe = attempt.probes.find((p) => !p.answeredAt);
    if (!openProbe) {
      // PROBING without an open probe row shouldn't happen; the concurrent
      // submit that consumed it is the closest truthful story.
      throw new ProbeAlreadyAnsweredException();
    }

    // Open gaps flow forward from the grader's authoritative remainingGaps on
    // the most recent answered probe — never rebuilt from targetGap, so a gap
    // the grader closed off-target is not resurrected. First turn starts from
    // the initial misses.
    const lastAnswered = answeredProbes[answeredProbes.length - 1];
    const openGaps = lastAnswered
      ? lastAnswered.remainingGaps
      : attempt.missed;

    const result = await this.grading.gradeProbe({
      title: attempt.question.title,
      keyTopics: attempt.question.keyTopics,
      initialScore: attempt.score,
      initialTranscript: attempt.transcript,
      priorProbes: answeredProbes.map((p) => ({
        question: p.question,
        transcript: p.transcript ?? '',
        addressed: p.addressed ?? false,
      })),
      openGaps,
      probeQuestion: openProbe.question,
      transcript: dto.transcript,
      inputMode: dto.inputMode,
      language: attempt.language,
    });

    const xpEarned = result.addressed ? PROBE_XP : PROBE_CONSOLATION_XP;
    const probesUsed = answeredProbes.length + 1;
    // Completion is backend-owned: all gaps closed, probe budget spent, or
    // the grader offered no next question.
    const complete =
      result.remainingGaps.length === 0 ||
      probesUsed >= attempt.maxProbes ||
      !result.nextProbe;
    // Mastery bonus only when this answer actually closed the last real gap —
    // never for a score-only session (no gaps to begin with) or a failed
    // answer whose gaps merely got filtered away by the subset guard.
    const allGapsClosed = result.remainingGaps.length === 0;
    const bonusXp =
      complete && allGapsClosed && result.addressed && openGaps.length > 0
        ? SESSION_MASTERY_BONUS_XP
        : 0;
    // Monotonic: probing only ever improves the score.
    const finalScore = Math.min(
      10,
      Math.max(0, Math.max(attempt.score, result.combinedScore)),
    );

    await this.prisma.$transaction(async (tx) => {
      // Conditional write defeats a concurrent double-submit.
      const marked = await tx.repProbe.updateMany({
        where: { id: openProbe.id, answeredAt: null },
        data: {
          transcript: dto.transcript,
          inputMode: dto.inputMode,
          addressed: result.addressed,
          feedback: result.feedback,
          remainingGaps: result.remainingGaps,
          xpEarned,
          answeredAt: new Date(),
        },
      });
      if (marked.count === 0) {
        throw new ProbeAlreadyAnsweredException();
      }

      // Advance the running result on every turn (not just completion), guarded
      // on status=PROBING so a concurrent TTL finalize at the 24h boundary
      // can't be overwritten and we never re-open a frozen attempt. finalScore/
      // finalVerdict give TTL-finalize and getStats the improved result to read.
      const advanced = await tx.repAttempt.updateMany({
        where: { id: attempt.id, status: RepAttemptStatus.PROBING },
        data: {
          finalScore,
          finalVerdict: result.combinedVerdict,
          probeXp: { increment: xpEarned + bonusXp },
          ...(complete
            ? { status: RepAttemptStatus.COMPLETED, completedAt: new Date() }
            : {}),
        },
      });
      if (advanced.count === 0) {
        // The session was finalized (TTL) between the status check and here.
        throw new RepSessionCompleteException();
      }

      if (!complete) {
        await tx.repProbe.create({
          data: {
            attemptId: attempt.id,
            index: openProbe.index + 1,
            question: result.nextProbe!,
            targetGap: result.remainingGaps[0] ?? null,
          },
        });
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
          xp: xpEarned + bonusXp,
          lastActivityAt: new Date(),
        },
        update: {
          xp: { increment: xpEarned + bonusXp },
          lastActivityAt: new Date(),
        },
      });
    });

    return {
      probeIndex: openProbe.index,
      addressed: result.addressed,
      feedback: result.feedback,
      xpEarned,
      session: {
        status: complete ? ('complete' as const) : ('probing' as const),
        probesUsed,
        maxProbes: attempt.maxProbes,
        probe: complete
          ? null
          : {
              index: openProbe.index + 1,
              question: result.nextProbe!,
              targetGap: result.remainingGaps[0] ?? null,
            },
      },
      final: complete
        ? {
            score: finalScore,
            scoreLabel: scoreLabelFor(finalScore),
            verdict: result.combinedVerdict,
            bonusXp,
            remainingGaps: result.remainingGaps,
          }
        : null,
      levelProgress: await this.getLevelProgress(userId),
    };
  }

  // ─── Drills list ────────────────────────────────────────────────────

  async getDrills(userId: string, query: DrillsQueryDto) {
    const group = query.group ?? 'all';
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;

    // Scope filters by specificity: category > track > group > all.
    const categoryScope: Prisma.InterviewQuestionWhereInput = query.category
      ? { interviewCategory: query.category }
      : query.track
        ? { interviewCategory: { in: categoriesForTracks([query.track]) } }
        : group !== 'all'
          ? { interviewCategory: { in: CATEGORY_GROUPS[group] } }
          : {};

    const where: Prisma.InterviewQuestionWhereInput = {
      isActive: true,
      isCodingQuestion: false,
      ...categoryScope,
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
        // Kept for shipped clients; new clients read estimatedSeconds.
        estimatedMinutes: q.estimatedMinutes,
        estimatedSeconds: REP_TARGET_SECONDS,
        category: q.interviewCategory,
        categoryGroup: groupForCategory(q.interviewCategory),
        done: done.has(q.id),
      })),
      total,
      page,
      limit,
      hasMore: page * limit < total,
      freeDrillsRemainingToday,
    };
  }

  // ─── Stats ──────────────────────────────────────────────────────────

  async getStats(userId: string) {
    const [countAgg, drills, streak, level, scores, recentAttempts] =
      await Promise.all([
        this.prisma.repAttempt.count({ where: { userId } }),
        this.prisma.repAttempt.count({
          where: { userId, source: RepSource.DRILL },
        }),
        this.learnGamification.getGlobalStreak(userId),
        this.getLevelProgress(userId),
        // Effective score = finalScore when a probing session improved it,
        // else the initial score. Prisma can't COALESCE inside an aggregate, so
        // fold the two smallints in memory (one row per attempt, cheap).
        this.prisma.repAttempt.findMany({
          where: { userId },
          select: { score: true, finalScore: true },
        }),
        this.prisma.repAttempt.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 200,
          select: {
            id: true,
            createdAt: true,
            source: true,
            score: true,
            finalScore: true,
            scoreLabel: true,
            xpEarned: true,
            followUpXp: true,
            probeXp: true,
            question: { select: { title: true } },
          },
        }),
      ]);

    const effectiveScores = scores.map((s) => s.finalScore ?? s.score);
    const averageScore = effectiveScores.length
      ? Math.round(
          (effectiveScores.reduce((a, b) => a + b, 0) /
            effectiveScores.length) *
            10,
        ) / 10
      : null;
    const bestScore = effectiveScores.length
      ? Math.max(...effectiveScores)
      : null;
    const xpOf = (a: {
      xpEarned: number;
      followUpXp: number;
      probeXp: number;
    }) => a.xpEarned + a.followUpXp + a.probeXp;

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
      bucket.xpEarned += xpOf(a);
      bucket.bestScore = Math.max(bucket.bestScore, a.finalScore ?? a.score);
      history.set(date, bucket);
    }

    return {
      totals: {
        reps: countAgg,
        drills,
        averageScore,
        bestScore,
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
      recent: recentAttempts.slice(0, 20).map((a) => {
        const score = a.finalScore ?? a.score;
        return {
          attemptId: a.id,
          date: a.createdAt.toISOString(),
          questionTitle: a.question.title,
          source: a.source,
          score,
          scoreLabel: a.finalScore != null ? scoreLabelFor(score) : a.scoreLabel,
          xpEarned: xpOf(a),
        };
      }),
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
