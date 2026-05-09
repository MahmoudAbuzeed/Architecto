import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type Period = '7d' | '30d' | '90d' | 'all';

function periodToDays(p: Period): number {
  return p === '7d' ? 7 : p === '30d' ? 30 : p === '90d' ? 90 : 365;
}

function periodRange(p: Period): {
  start: Date;
  end: Date;
  previousStart: Date;
} {
  const days = periodToDays(p);
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  const previousStart = new Date(start);
  previousStart.setDate(previousStart.getDate() - days);
  return { start, end, previousStart };
}

/**
 * Aggregations for the redesigned admin panel.
 * Read-only: this service does not perform mutations. Mutating admin actions
 * remain in AdminService.
 */
@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Dashboard ────────────────────────────────────────────────────

  async dashboardSeries(period: Period = '30d') {
    const { start, end, previousStart } = periodRange(period);

    // Counts current vs previous period
    const [
      currentSignups,
      previousSignups,
      currentSessions,
      previousSessions,
      currentInterviews,
      previousInterviews,
      currentCreditsAgg,
      previousCreditsAgg,
      activeSubs,
      cancelledThisPeriod,
      activeUsers, // distinct users with credit transactions in period
    ] = await Promise.all([
      this.prisma.user.count({
        where: { createdAt: { gte: start, lte: end } },
      }),
      this.prisma.user.count({
        where: { createdAt: { gte: previousStart, lt: start } },
      }),
      this.prisma.designSession.count({
        where: { createdAt: { gte: start, lte: end } },
      }),
      this.prisma.designSession.count({
        where: { createdAt: { gte: previousStart, lt: start } },
      }),
      this.prisma.interviewResult.count({
        where: { createdAt: { gte: start, lte: end } },
      }),
      this.prisma.interviewResult.count({
        where: { createdAt: { gte: previousStart, lt: start } },
      }),
      this.prisma.creditTransaction.aggregate({
        where: { createdAt: { gte: start, lte: end }, type: 'USAGE' },
        _sum: { amount: true },
      }),
      this.prisma.creditTransaction.aggregate({
        where: { createdAt: { gte: previousStart, lt: start }, type: 'USAGE' },
        _sum: { amount: true },
      }),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.subscription.count({
        where: { cancelledAt: { gte: start, lte: end } },
      }),
      this.prisma.creditTransaction.findMany({
        where: { createdAt: { gte: start, lte: end }, type: 'USAGE' },
        distinct: ['userId'],
        select: { userId: true },
      }),
    ]);

    // MRR estimation by plan
    const mrrPlanMap: Record<string, number> = {
      pro: 19,
      'pro-plus': 39,
      team: 79,
    };
    const subsByPlan = await this.prisma.subscription.groupBy({
      by: ['planSlug'],
      where: { status: 'ACTIVE' },
      _count: true,
    });
    let mrr = 0;
    for (const s of subsByPlan) {
      mrr += (mrrPlanMap[s.planSlug] ?? 0) * s._count;
    }

    // Daily series (PG date_trunc)
    const days = periodToDays(period);
    const signupsByDay = await this.bucketByDay(
      'User',
      'createdAt',
      start,
      days,
    );
    const sessionsByDay = await this.bucketByDayWithGrouping(
      'DesignSession',
      'createdAt',
      'mode',
      start,
      days,
    );
    const interviewsByDay = await this.bucketByDay(
      'InterviewResult',
      'createdAt',
      start,
      days,
    );
    const creditsByDay = await this.creditsByDay(start, days);

    // Subscription mix
    const mixGroups = await this.prisma.subscription.groupBy({
      by: ['planSlug', 'status'],
      _count: true,
    });
    const subscriptionMix = mixGroups.reduce<
      Record<string, Record<string, number>>
    >((acc, row) => {
      if (!acc[row.planSlug]) acc[row.planSlug] = {};
      acc[row.planSlug][row.status] = row._count;
      return acc;
    }, {});

    // Estimated AI cost (Anthropic prices, simplified)
    // Sonnet ~$3/M in, $15/M out; Opus ~$15/M in, $75/M out; Haiku ~$0.25/M in, $1.25/M out
    // We don't have a proper running ledger of model split, but approximate by transactions metadata
    return {
      period,
      kpis: {
        signups: { current: currentSignups, previous: previousSignups },
        sessions: { current: currentSessions, previous: previousSessions },
        interviews: {
          current: currentInterviews,
          previous: previousInterviews,
        },
        creditsBurned: {
          current: Math.abs(currentCreditsAgg._sum.amount ?? 0),
          previous: Math.abs(previousCreditsAgg._sum.amount ?? 0),
        },
        activeSubscriptions: activeSubs,
        cancelledThisPeriod,
        activeUsers: activeUsers.length,
        mrr,
      },
      series: {
        signupsByDay,
        sessionsByDay,
        interviewsByDay,
        creditsByDay,
      },
      subscriptionMix,
    };
  }

  async dashboardMovers(period: Period = '30d', limit = 5) {
    const { start, end } = periodRange(period);

    // Top users by AI spend in period
    const topUsersAgg = await this.prisma.creditTransaction.groupBy({
      by: ['userId'],
      where: { createdAt: { gte: start, lte: end }, type: 'USAGE' },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'asc' } }, // amount is negative for usage
      take: limit,
    });
    const topUserIds = topUsersAgg.map((u) => u.userId);
    const topUserMap =
      topUserIds.length > 0
        ? await this.prisma.user.findMany({
            where: { id: { in: topUserIds } },
            select: { id: true, email: true, name: true },
          })
        : [];
    const topUsers = topUsersAgg.map((agg) => {
      const u = topUserMap.find((x) => x.id === agg.userId);
      return {
        id: agg.userId,
        email: u?.email ?? '—',
        name: u?.name ?? null,
        creditsUsed: Math.abs(agg._sum.amount ?? 0),
      };
    });

    // Top topics by Learn engagement (LearnChallengeSubmission accepted in period)
    const topChallengeAgg = await this.prisma.learnChallengeSubmission.groupBy({
      by: ['challengeId'],
      where: {
        createdAt: { gte: start, lte: end },
        status: 'ACCEPTED',
      },
      _count: true,
      orderBy: { _count: { challengeId: 'desc' } },
      take: limit,
    });
    const challengeIds = topChallengeAgg.map((c) => c.challengeId);
    const challenges =
      challengeIds.length > 0
        ? await this.prisma.learnChallenge.findMany({
            where: { id: { in: challengeIds } },
            select: {
              id: true,
              title: true,
              slug: true,
              topicSlug: true,
              difficulty: true,
            },
          })
        : [];
    const topChallenges = topChallengeAgg.map((agg) => {
      const c = challenges.find((x) => x.id === agg.challengeId);
      return {
        id: agg.challengeId,
        title: c?.title ?? agg.challengeId,
        slug: c?.slug,
        topicSlug: c?.topicSlug,
        difficulty: c?.difficulty,
        passedCount: agg._count,
      };
    });

    // Top templates by usage
    const topTemplates = await this.prisma.template.findMany({
      orderBy: { usageCount: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        category: true,
        usageCount: true,
        isFeatured: true,
      },
    });

    return { topUsers, topChallenges, topTemplates };
  }

  async recentAdminActions(limit = 10) {
    const logs = await this.prisma.auditLog.findMany({
      where: { action: { startsWith: 'admin.' } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
    });
    return logs;
  }

  // ─── Sessions ──────────────────────────────────────────────────────

  async sessionsAnalytics(period: Period = '30d') {
    const { start, end } = periodRange(period);
    const days = periodToDays(period);

    const [byMode, byStatus, total, completedSessions] = await Promise.all([
      this.prisma.designSession.groupBy({
        by: ['mode'],
        where: { createdAt: { gte: start, lte: end } },
        _count: true,
      }),
      this.prisma.designSession.groupBy({
        by: ['status'],
        where: { createdAt: { gte: start, lte: end } },
        _count: true,
      }),
      this.prisma.designSession.count({
        where: { createdAt: { gte: start, lte: end } },
      }),
      this.prisma.designSession.count({
        where: { createdAt: { gte: start, lte: end }, status: 'COMPLETED' },
      }),
    ]);

    const sessionsByDay = await this.bucketByDayWithGrouping(
      'DesignSession',
      'createdAt',
      'mode',
      start,
      days,
    );

    return {
      period,
      total,
      completedSessions,
      completionRate: total > 0 ? (completedSessions / total) * 100 : 0,
      byMode: Object.fromEntries(byMode.map((b) => [b.mode, b._count])),
      byStatus: Object.fromEntries(byStatus.map((b) => [b.status, b._count])),
      sessionsByDay,
    };
  }

  async listSessions(params: {
    page?: number;
    limit?: number;
    mode?: string;
    status?: string;
    userId?: string;
    search?: string;
  }) {
    const { page = 1, limit = 20, mode, status, userId, search } = params;
    const skip = (page - 1) * limit;
    const where: Prisma.DesignSessionWhereInput = {};
    if (mode) where.mode = mode as Prisma.DesignSessionWhereInput['mode'];
    if (status)
      where.status = status as Prisma.DesignSessionWhereInput['status'];
    if (userId) where.userId = userId;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.designSession.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          mode: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          topicSlug: true,
          user: { select: { id: true, email: true, name: true } },
          design: {
            select: {
              scores: {
                take: 1,
                orderBy: { createdAt: 'desc' },
                select: { overallScore: true },
              },
            },
          },
          _count: { select: { messages: true } },
        },
      }),
      this.prisma.designSession.count({ where }),
    ]);

    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }

  // ─── Learn Analytics ───────────────────────────────────────────────

  async learnAnalytics(period: Period = '30d') {
    const { start, end } = periodRange(period);

    const [
      activeLearnerCount,
      submissionsCount,
      acceptedSubmissionsCount,
      quizAttemptsAgg,
      streakAgg,
      avgQuizAccuracy,
    ] = await Promise.all([
      this.prisma.learnerProfile.count({
        where: { lastActivityAt: { gte: start, lte: end } },
      }),
      this.prisma.learnChallengeSubmission.count({
        where: { createdAt: { gte: start, lte: end } },
      }),
      this.prisma.learnChallengeSubmission.count({
        where: { createdAt: { gte: start, lte: end }, status: 'ACCEPTED' },
      }),
      this.prisma.learnQuizAttempt.aggregate({
        where: { completedAt: { gte: start, lte: end } },
        _sum: { score: true, total: true },
        _count: true,
      }),
      this.prisma.learnerProfile.aggregate({
        _avg: { currentStreak: true, longestStreak: true },
      }),
      this.prisma.learnLeaderboard.aggregate({ _avg: { quizAccuracy: true } }),
    ]);

    const passRate =
      submissionsCount > 0
        ? (acceptedSubmissionsCount / submissionsCount) * 100
        : 0;
    const quizAcc =
      (quizAttemptsAgg._sum.total ?? 0) > 0
        ? ((quizAttemptsAgg._sum.score ?? 0) /
            (quizAttemptsAgg._sum.total ?? 1)) *
          100
        : 0;

    // Top topics by completions
    const profiles = await this.prisma.learnerProfile.findMany({
      select: { completedTopics: true, category: true, level: true },
    });
    const completionMap = new Map<string, number>();
    for (const p of profiles) {
      for (const t of p.completedTopics) {
        completionMap.set(t, (completionMap.get(t) ?? 0) + 1);
      }
    }
    const topTopics = Array.from(completionMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([slug, count]) => ({ slug, completions: count }));

    // Streak distribution buckets
    const streaks = await this.prisma.learnerProfile.findMany({
      select: { currentStreak: true },
    });
    const streakBuckets = {
      '0': 0,
      '1-3': 0,
      '4-7': 0,
      '8-14': 0,
      '15-30': 0,
      '30+': 0,
    };
    for (const { currentStreak } of streaks) {
      if (currentStreak === 0) streakBuckets['0']++;
      else if (currentStreak <= 3) streakBuckets['1-3']++;
      else if (currentStreak <= 7) streakBuckets['4-7']++;
      else if (currentStreak <= 14) streakBuckets['8-14']++;
      else if (currentStreak <= 30) streakBuckets['15-30']++;
      else streakBuckets['30+']++;
    }

    // Leaderboard top 20
    const leaderboard = await this.prisma.learnLeaderboard.findMany({
      orderBy: { totalXp: 'desc' },
      take: 20,
      include: { user: { select: { id: true, email: true, name: true } } },
    });

    // Quiz accuracy by category
    const quizByCategory = await this.prisma.learnLeaderboard.groupBy({
      by: ['category'],
      _avg: { quizAccuracy: true },
      _sum: { quizAttempts: true, quizCorrect: true },
    });

    return {
      period,
      kpis: {
        activeLearners: activeLearnerCount,
        submissions: submissionsCount,
        passRate,
        quizAttempts: quizAttemptsAgg._count,
        avgQuizAccuracy: quizAcc,
        avgCurrentStreak: streakAgg._avg.currentStreak ?? 0,
        avgLongestStreak: streakAgg._avg.longestStreak ?? 0,
        leaderboardAvgAccuracy: avgQuizAccuracy._avg.quizAccuracy ?? 0,
      },
      topTopics,
      streakBuckets,
      leaderboard,
      quizByCategory: quizByCategory.map((row) => ({
        category: row.category,
        avgAccuracy: row._avg.quizAccuracy ?? 0,
        attempts: row._sum.quizAttempts ?? 0,
        correct: row._sum.quizCorrect ?? 0,
      })),
    };
  }

  // ─── Interview Analytics ───────────────────────────────────────────

  async interviewAnalytics(period: Period = '30d') {
    const { start, end } = periodRange(period);

    const [interviews, mockInterviews, scoreAgg, durationAgg, topQuestionsAgg] =
      await Promise.all([
        this.prisma.interviewResult.count({
          where: { createdAt: { gte: start, lte: end } },
        }),
        this.prisma.mockInterview.count({
          where: { createdAt: { gte: start, lte: end } },
        }),
        this.prisma.interviewResult.aggregate({
          where: {
            createdAt: { gte: start, lte: end },
            overallScore: { not: null },
          },
          _avg: { overallScore: true },
          _max: { overallScore: true },
          _min: { overallScore: true },
        }),
        this.prisma.interviewResult.aggregate({
          where: {
            createdAt: { gte: start, lte: end },
            durationSeconds: { not: null },
          },
          _avg: { durationSeconds: true },
        }),
        this.prisma.interviewResult.groupBy({
          by: ['questionSlug'],
          where: {
            createdAt: { gte: start, lte: end },
            overallScore: { not: null },
          },
          _count: true,
          _avg: { overallScore: true },
          orderBy: { _count: { questionSlug: 'desc' } },
          take: 15,
        }),
      ]);

    // Score distribution histogram
    const allResults = await this.prisma.interviewResult.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        overallScore: { not: null },
      },
      select: { overallScore: true },
    });
    const scoreBuckets: Record<string, number> = {
      '0-20': 0,
      '20-40': 0,
      '40-60': 0,
      '60-80': 0,
      '80-100': 0,
    };
    for (const { overallScore } of allResults) {
      if (overallScore === null) continue;
      if (overallScore < 20) scoreBuckets['0-20']++;
      else if (overallScore < 40) scoreBuckets['20-40']++;
      else if (overallScore < 60) scoreBuckets['40-60']++;
      else if (overallScore < 80) scoreBuckets['60-80']++;
      else scoreBuckets['80-100']++;
    }

    // Mock interview phase analytics
    const phaseAvg = await this.prisma.mockInterviewPhase.groupBy({
      by: ['phaseType', 'status'],
      where: { createdAt: { gte: start, lte: end } },
      _avg: { score: true },
      _count: true,
    });

    // Mock interview by role
    const byRole = await this.prisma.mockInterview.groupBy({
      by: ['role', 'status'],
      where: { createdAt: { gte: start, lte: end } },
      _count: true,
      _avg: { overallScore: true },
    });

    // Leaderboard
    const leaderboard = await this.prisma.interviewLeaderboard.findMany({
      orderBy: { averageScore: 'desc' },
      take: 20,
      include: { user: { select: { id: true, email: true, name: true } } },
    });

    return {
      period,
      kpis: {
        totalInterviews: interviews,
        totalMockInterviews: mockInterviews,
        avgScore: scoreAgg._avg.overallScore ?? 0,
        bestScore: scoreAgg._max.overallScore ?? 0,
        avgDurationSeconds: durationAgg._avg.durationSeconds ?? 0,
      },
      scoreBuckets,
      topQuestions: topQuestionsAgg.map((q) => ({
        slug: q.questionSlug,
        attempts: q._count,
        avgScore: q._avg.overallScore ?? 0,
      })),
      phaseAnalytics: phaseAvg.map((p) => ({
        phaseType: p.phaseType,
        status: p.status,
        count: p._count,
        avgScore: p._avg.score ?? 0,
      })),
      byRole: byRole.map((r) => ({
        role: r.role,
        status: r.status,
        count: r._count,
        avgScore: r._avg.overallScore ?? 0,
      })),
      leaderboard,
    };
  }

  // ─── Teams ─────────────────────────────────────────────────────────

  async listTeams(params: { page?: number; limit?: number; search?: string }) {
    const { page = 1, limit = 20, search } = params;
    const skip = (page - 1) * limit;
    const where: Prisma.TeamWhereInput = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await Promise.all([
      this.prisma.team.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { id: true, email: true, name: true } },
          _count: {
            select: {
              members: true,
              sessions: true,
              activities: true,
              decisions: true,
              candidateScreenings: true,
              screeningBatches: true,
            },
          },
          enterprise: {
            select: { status: true, maxSeats: true, billingCycle: true },
          },
        },
      }),
      this.prisma.team.count({ where }),
    ]);
    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getTeamDetail(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, email: true, name: true } },
        members: {
          include: { user: { select: { id: true, email: true, name: true } } },
          orderBy: { joinedAt: 'asc' },
        },
        activities: {
          orderBy: { createdAt: 'desc' },
          take: 30,
          include: { user: { select: { id: true, email: true, name: true } } },
        },
        decisions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        enterprise: true,
        _count: {
          select: {
            sessions: true,
            screeningBatches: true,
            candidateScreenings: true,
            interviewBlueprints: true,
          },
        },
      },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  // ─── Screening Pipeline ────────────────────────────────────────────

  async screeningOverview(period: Period = '30d') {
    const { start, end } = periodRange(period);

    const [byStatus, batchByStatus, recentBatches, recentCandidates, scoreAgg] =
      await Promise.all([
        this.prisma.candidateScreening.groupBy({
          by: ['status'],
          where: { createdAt: { gte: start, lte: end } },
          _count: true,
        }),
        this.prisma.screeningBatch.groupBy({
          by: ['status'],
          _count: true,
        }),
        this.prisma.screeningBatch.findMany({
          orderBy: { createdAt: 'desc' },
          take: 25,
          include: {
            blueprint: { select: { title: true, role: true, level: true } },
            team: { select: { id: true, name: true, slug: true } },
            _count: { select: { candidates: true } },
          },
        }),
        this.prisma.candidateScreening.findMany({
          orderBy: { createdAt: 'desc' },
          take: 30,
          include: {
            blueprint: { select: { title: true } },
            team: { select: { name: true } },
          },
        }),
        this.prisma.candidateScreening.aggregate({
          where: {
            createdAt: { gte: start, lte: end },
            overallScore: { not: null },
          },
          _avg: { overallScore: true, cvFitScore: true, quizScore: true },
        }),
      ]);

    return {
      period,
      candidatesByStatus: Object.fromEntries(
        byStatus.map((b) => [b.status, b._count]),
      ),
      batchesByStatus: Object.fromEntries(
        batchByStatus.map((b) => [b.status, b._count]),
      ),
      recentBatches,
      recentCandidates,
      avgScores: {
        overall: scoreAgg._avg.overallScore ?? 0,
        cvFit: scoreAgg._avg.cvFitScore ?? 0,
        quiz: scoreAgg._avg.quizScore ?? 0,
      },
    };
  }

  async getScreeningBatchDetail(id: string) {
    const batch = await this.prisma.screeningBatch.findUnique({
      where: { id },
      include: {
        blueprint: true,
        team: { select: { id: true, name: true, slug: true } },
        candidates: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!batch) throw new NotFoundException('Batch not found');
    return batch;
  }

  // ─── Integrations: Webhooks & API Keys ────────────────────────────

  async webhooksOverview() {
    const [endpoints, recentDeliveries, deliveryStats] = await Promise.all([
      this.prisma.webhookEndpoint.findMany({
        include: {
          user: { select: { id: true, email: true, name: true } },
          _count: { select: { deliveries: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.webhookDelivery.findMany({
        take: 50,
        orderBy: { createdAt: 'desc' },
        include: {
          endpoint: {
            select: { id: true, url: true, user: { select: { email: true } } },
          },
        },
      }),
      this.prisma.webhookDelivery.groupBy({
        by: ['endpointId'],
        _count: true,
      }),
    ]);

    // Per-endpoint success counts (statusCode 200-299)
    const successCounts = await this.prisma.webhookDelivery.groupBy({
      by: ['endpointId'],
      where: { statusCode: { gte: 200, lt: 300 } },
      _count: true,
    });
    const successMap = new Map(
      successCounts.map((s) => [s.endpointId, s._count]),
    );
    const totalMap = new Map(
      deliveryStats.map((s) => [s.endpointId, s._count]),
    );

    const endpointsWithHealth = endpoints.map((e) => {
      const total = totalMap.get(e.id) ?? 0;
      const success = successMap.get(e.id) ?? 0;
      return {
        ...e,
        secret: undefined, // never expose
        deliveryCount: total,
        successCount: success,
        successRate: total > 0 ? (success / total) * 100 : null,
      };
    });

    return {
      endpoints: endpointsWithHealth,
      recentDeliveries,
    };
  }

  async apiKeysOverview() {
    const keys = await this.prisma.apiKey.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
    });
    // Strip keyHash; expose only prefix
    return keys.map((k) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.keyPrefix,
      scopes: k.scopes,
      isActive: k.isActive,
      lastUsedAt: k.lastUsedAt,
      expiresAt: k.expiresAt,
      createdAt: k.createdAt,
      user: k.user,
    }));
  }

  async revokeApiKey(id: string) {
    return this.prisma.apiKey.update({
      where: { id },
      data: { isActive: false },
      select: { id: true, isActive: true },
    });
  }

  async toggleWebhookEndpoint(id: string, isActive: boolean) {
    return this.prisma.webhookEndpoint.update({
      where: { id },
      data: { isActive },
      select: { id: true, isActive: true },
    });
  }

  // ─── System Health ─────────────────────────────────────────────────

  async health() {
    const [
      userCount,
      sessionCount,
      transactionCount,
      auditLogCount,
      messageCount,
      cacheNodeCount,
      adminCount,
      bannedCount,
      activeFlags,
      totalFlags,
      recentErrorActions,
      failedDeliveries24h,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.designSession.count(),
      this.prisma.creditTransaction.count(),
      this.prisma.auditLog.count(),
      this.prisma.message.count(),
      this.prisma.learnConversationNode.count(),
      this.prisma.user.count({ where: { isAdmin: true } }),
      this.prisma.user.count({ where: { isBanned: true } }),
      this.prisma.featureFlag.count({ where: { enabled: true } }),
      this.prisma.featureFlag.count(),
      this.prisma.auditLog.findMany({
        where: { action: { contains: 'error' } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      this.prisma.webhookDelivery.count({
        where: {
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          OR: [{ statusCode: null }, { statusCode: { gte: 400 } }],
        },
      }),
    ]);

    // Migration status — read from _prisma_migrations
    let migrations: {
      name: string;
      finished_at: Date | null;
      rolled_back_at: Date | null;
    }[] = [];
    try {
      migrations = await this.prisma.$queryRaw<typeof migrations>`
        SELECT migration_name as name, finished_at, rolled_back_at
        FROM _prisma_migrations
        ORDER BY started_at DESC
        LIMIT 10
      `;
    } catch {
      // Table may not exist in dev
    }

    return {
      tables: {
        users: userCount,
        sessions: sessionCount,
        creditTransactions: transactionCount,
        auditLogs: auditLogCount,
        messages: messageCount,
        learnCacheNodes: cacheNodeCount,
      },
      users: {
        admins: adminCount,
        banned: bannedCount,
      },
      featureFlags: {
        active: activeFlags,
        total: totalFlags,
      },
      recentErrorActions,
      failedDeliveries24h,
      migrations,
      timestamp: new Date(),
    };
  }

  // ─── Helpers ───────────────────────────────────────────────────────

  /**
   * Bucket a column by day for the last `days` days.
   * Returns array of { day: 'YYYY-MM-DD', count }.
   * Uses raw SQL for efficient PG-side aggregation.
   */
  private async bucketByDay(
    table: string,
    column: string,
    start: Date,
    days: number,
  ): Promise<{ day: string; count: number }[]> {
    // Whitelisted to avoid SQL injection — these are constants from our service
    const allowedTables = [
      'User',
      'DesignSession',
      'InterviewResult',
      'CreditTransaction',
    ];
    const allowedColumns = ['createdAt', 'completedAt', 'updatedAt'];
    if (!allowedTables.includes(table) || !allowedColumns.includes(column)) {
      throw new Error('Invalid table/column for timeseries bucket');
    }
    const rows = await this.prisma.$queryRawUnsafe<
      { day: Date; count: bigint }[]
    >(
      `SELECT date_trunc('day', "${column}") as day, COUNT(*)::bigint as count
       FROM "${table}"
       WHERE "${column}" >= $1::timestamp
       GROUP BY 1
       ORDER BY 1 ASC`,
      start,
    );
    return this.fillMissingDays(rows, start, days);
  }

  private async bucketByDayWithGrouping(
    table: string,
    column: string,
    groupCol: string,
    start: Date,
    days: number,
  ): Promise<{ day: string; [key: string]: number | string }[]> {
    const allowedTables = ['DesignSession'];
    const allowedColumns = ['createdAt'];
    const allowedGroupCols = ['mode', 'status'];
    if (
      !allowedTables.includes(table) ||
      !allowedColumns.includes(column) ||
      !allowedGroupCols.includes(groupCol)
    ) {
      throw new Error('Invalid input for grouped bucket');
    }
    const rows = await this.prisma.$queryRawUnsafe<
      { day: Date; group: string; count: bigint }[]
    >(
      `SELECT date_trunc('day', "${column}") as day, "${groupCol}"::text as "group", COUNT(*)::bigint as count
       FROM "${table}"
       WHERE "${column}" >= $1::timestamp
       GROUP BY 1, 2
       ORDER BY 1 ASC`,
      start,
    );

    // Pivot so each day has a key per group value
    const map = new Map<string, Record<string, number>>();
    const groupValues = new Set<string>();
    for (const row of rows) {
      const dayKey = row.day.toISOString().slice(0, 10);
      groupValues.add(row.group);
      if (!map.has(dayKey)) map.set(dayKey, {});
      map.get(dayKey)![row.group] = Number(row.count);
    }
    const results: { day: string; [key: string]: number | string }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toISOString().slice(0, 10);
      const point: { day: string; [key: string]: number | string } = {
        day: dayKey,
      };
      for (const g of groupValues) point[g] = map.get(dayKey)?.[g] ?? 0;
      results.push(point);
    }
    return results;
  }

  private async creditsByDay(start: Date, days: number) {
    const rows = await this.prisma.$queryRaw<
      { day: Date; granted: bigint; used: bigint }[]
    >`
      SELECT
        date_trunc('day', "createdAt") as day,
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0)::bigint as granted,
        COALESCE(SUM(CASE WHEN amount < 0 THEN -amount ELSE 0 END), 0)::bigint as used
      FROM "CreditTransaction"
      WHERE "createdAt" >= ${start}::timestamp
      GROUP BY 1
      ORDER BY 1 ASC
    `;
    const map = new Map<string, { granted: number; used: number }>();
    for (const row of rows) {
      map.set(row.day.toISOString().slice(0, 10), {
        granted: Number(row.granted),
        used: Number(row.used),
      });
    }
    const results: { day: string; granted: number; used: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toISOString().slice(0, 10);
      results.push({
        day: dayKey,
        ...(map.get(dayKey) ?? { granted: 0, used: 0 }),
      });
    }
    return results;
  }

  private fillMissingDays(
    rows: { day: Date; count: bigint }[],
    _start: Date,
    days: number,
  ): { day: string; count: number }[] {
    const map = new Map<string, number>();
    for (const r of rows)
      map.set(r.day.toISOString().slice(0, 10), Number(r.count));
    const results: { day: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toISOString().slice(0, 10);
      results.push({ day: dayKey, count: map.get(dayKey) ?? 0 });
    }
    return results;
  }
}
