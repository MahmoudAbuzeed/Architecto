import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { CreditTransactionType } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private creditsService: CreditsService,
  ) {}

  // ─── Dashboard Stats ──────────────────────────────────────────────

  async getStats() {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      signupsToday,
      signupsWeek,
      signupsMonth,
      subscriptions,
      totalSessions,
      sessionsToday,
      totalCreditsUsed,
      totalInterviews,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { createdAt: { gte: startOfDay } } }),
      this.prisma.user.count({ where: { createdAt: { gte: startOfWeek } } }),
      this.prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
      this.prisma.subscription.groupBy({
        by: ['planSlug', 'status'],
        _count: true,
      }),
      this.prisma.designSession.count(),
      this.prisma.designSession.count({ where: { createdAt: { gte: startOfDay } } }),
      this.prisma.user.aggregate({ _sum: { totalCreditsUsed: true } }),
      this.prisma.interviewResult.count(),
    ]);

    const subscriptionsByPlan: Record<string, number> = {};
    let activeSubscriptions = 0;
    for (const s of subscriptions) {
      if (s.status === 'ACTIVE') {
        subscriptionsByPlan[s.planSlug] = (subscriptionsByPlan[s.planSlug] || 0) + s._count;
        activeSubscriptions += s._count;
      }
    }

    return {
      totalUsers,
      signupsToday,
      signupsWeek,
      signupsMonth,
      activeSubscriptions,
      subscriptionsByPlan,
      totalSessions,
      sessionsToday,
      totalCreditsUsed: totalCreditsUsed._sum.totalCreditsUsed || 0,
      totalInterviews,
    };
  }

  // ─── Users ─────────────────────────────────────────────────────────

  async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    planFilter?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { page = 1, limit = 20, search, planFilter, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (planFilter) {
      if (planFilter === 'free') {
        where.subscription = null;
      } else {
        where.subscription = { planSlug: planFilter };
      }
    }

    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          email: true,
          name: true,
          credits: true,
          totalCreditsUsed: true,
          isAdmin: true,
          isEmailVerified: true,
          createdAt: true,
          subscription: {
            select: {
              planSlug: true,
              status: true,
              creditsPerPeriod: true,
            },
          },
          _count: {
            select: {
              sessions: true,
              interviewResults: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUserDetail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        credits: true,
        totalCreditsUsed: true,
        isAdmin: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
        subscription: true,
        learnerProfiles: true,
        _count: {
          select: {
            sessions: true,
            interviewResults: true,
            publishedDesigns: true,
            creditTransactions: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const [recentSessions, recentTransactions, interviewResults] = await Promise.all([
      this.prisma.designSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          title: true,
          status: true,
          mode: true,
          createdAt: true,
        },
      }),
      this.prisma.creditTransaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          amount: true,
          type: true,
          description: true,
          createdAt: true,
        },
      }),
      this.prisma.interviewResult.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          questionSlug: true,
          overallScore: true,
          completedAt: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      ...user,
      recentSessions,
      recentTransactions,
      interviewResults,
    };
  }

  async updateUserSubscription(userId: string, planSlug: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const planCredits: Record<string, number> = {
      free: 50_000,
      pro: 500_000,
      'pro-plus': 1_000_000,
      team: 2_000_000,
    };

    const credits = planCredits[planSlug] ?? 50_000;
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const subscription = await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planSlug,
        status: 'ACTIVE',
        stripeSubscriptionId: `admin-${Date.now()}`,
        stripeCustomerId: `admin-${userId}`,
        creditsPerPeriod: credits,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
      update: {
        planSlug,
        status: 'ACTIVE',
        creditsPerPeriod: credits,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelledAt: null,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { credits },
    });

    return subscription;
  }

  async adjustCredits(userId: string, amount: number, description: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const newBalance = await this.creditsService.addCredits(
      userId,
      amount,
      CreditTransactionType.ADMIN_ADJUSTMENT,
      description || `Admin adjustment: ${amount > 0 ? '+' : ''}${amount} credits`,
    );

    return { userId, newBalance, amount };
  }

  async toggleAdmin(userId: string, isAdmin: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data: { isAdmin },
      select: { id: true, email: true, name: true, isAdmin: true },
    });
  }

  // ─── Subscriptions ────────────────────────────────────────────────

  async getSubscriptions(params: {
    page?: number;
    limit?: number;
    planFilter?: string;
    statusFilter?: string;
  }) {
    const { page = 1, limit = 20, planFilter, statusFilter } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (planFilter) where.planSlug = planFilter;
    if (statusFilter) where.status = statusFilter;

    const [subscriptions, total] = await Promise.all([
      this.prisma.subscription.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, email: true, name: true, credits: true },
          },
        },
      }),
      this.prisma.subscription.count({ where }),
    ]);

    const planPrices: Record<string, number> = {
      pro: 19,
      'pro-plus': 39,
      team: 79,
    };
    const activeByPlan = await this.prisma.subscription.groupBy({
      by: ['planSlug'],
      where: { status: 'ACTIVE' },
      _count: true,
    });

    let estimatedMRR = 0;
    for (const g of activeByPlan) {
      estimatedMRR += (planPrices[g.planSlug] || 0) * g._count;
    }

    return {
      subscriptions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      estimatedMRR,
      activeByPlan,
    };
  }

  // ─── AI Cost ──────────────────────────────────────────────────────

  async getAICost(params: { startDate?: string; endDate?: string }) {
    const now = new Date();
    const start = params.startDate ? new Date(params.startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = params.endDate ? new Date(params.endDate) : now;

    const transactions = await this.prisma.creditTransaction.findMany({
      where: {
        type: CreditTransactionType.USAGE,
        createdAt: { gte: start, lte: end },
        metadata: { not: null as any },
      },
      select: {
        amount: true,
        metadata: true,
        createdAt: true,
      },
    });

    const pricing: Record<string, { input: number; output: number }> = {
      'claude-sonnet': { input: 3, output: 15 },
      'claude-3-5-sonnet': { input: 3, output: 15 },
      'claude-3-5-sonnet-20241022': { input: 3, output: 15 },
      'claude-sonnet-4-20250514': { input: 3, output: 15 },
      'claude-opus': { input: 15, output: 75 },
      'claude-3-opus': { input: 15, output: 75 },
    };

    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let totalCreditsUsed = 0;
    const byModel: Record<string, { inputTokens: number; outputTokens: number; cost: number; count: number }> = {};

    for (const tx of transactions) {
      const meta = tx.metadata as any;
      if (!meta) continue;

      const inputTokens = meta.inputTokens || 0;
      const outputTokens = meta.outputTokens || 0;
      const model = meta.model || 'unknown';

      totalInputTokens += inputTokens;
      totalOutputTokens += outputTokens;
      totalCreditsUsed += Math.abs(tx.amount);

      if (!byModel[model]) {
        byModel[model] = { inputTokens: 0, outputTokens: 0, cost: 0, count: 0 };
      }
      byModel[model].inputTokens += inputTokens;
      byModel[model].outputTokens += outputTokens;
      byModel[model].count += 1;

      const modelPricing = Object.entries(pricing).find(([key]) =>
        model.toLowerCase().includes(key.toLowerCase().replace('claude-', '')),
      );
      const rates = modelPricing ? modelPricing[1] : pricing['claude-sonnet'];

      const cost = (inputTokens / 1_000_000) * rates.input + (outputTokens / 1_000_000) * rates.output;
      byModel[model].cost += cost;
    }

    const totalEstimatedCost = Object.values(byModel).reduce((sum, m) => sum + m.cost, 0);

    const activeSubscriptions = await this.prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      select: { planSlug: true },
    });

    const planPrices: Record<string, number> = { pro: 19, 'pro-plus': 39, team: 79 };
    const totalRevenue = activeSubscriptions.reduce(
      (sum, s) => sum + (planPrices[s.planSlug] || 0),
      0,
    );

    return {
      period: { start, end },
      totalInputTokens,
      totalOutputTokens,
      totalCreditsUsed,
      totalEstimatedCost: Math.round(totalEstimatedCost * 100) / 100,
      totalRevenue,
      margin: Math.round((totalRevenue - totalEstimatedCost) * 100) / 100,
      recommendedTopUp: Math.round(totalEstimatedCost * 1.2 * 100) / 100,
      byModel,
      transactionCount: transactions.length,
    };
  }

  // ─── Content ──────────────────────────────────────────────────────

  async getTemplates() {
    return this.prisma.template.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        difficulty: true,
        isPublic: true,
        isFeatured: true,
        usageCount: true,
        createdAt: true,
      },
    });
  }

  async updateTemplate(id: string, data: { isPublic?: boolean; isFeatured?: boolean; category?: string }) {
    return this.prisma.template.update({
      where: { id },
      data,
    });
  }

  async getQuestions() {
    return this.prisma.interviewQuestion.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateQuestion(id: string, data: { isActive?: boolean; difficulty?: string }) {
    return this.prisma.interviewQuestion.update({
      where: { id },
      data,
    });
  }

  async getGallery(params: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = params;
    const skip = (page - 1) * limit;

    const [designs, total] = await Promise.all([
      this.prisma.publishedDesign.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { id: true, email: true, name: true },
          },
        },
      }),
      this.prisma.publishedDesign.count(),
    ]);

    return { designs, total, page, totalPages: Math.ceil(total / limit) };
  }

  async deleteGalleryDesign(id: string) {
    return this.prisma.publishedDesign.delete({ where: { id } });
  }

  // ─── Content: Learn Topics ───────────────────────────────────────

  async getLearnTopics(params: { category?: string; level?: string; page?: number; limit?: number }) {
    const { category, level, page = 1, limit = 50 } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (category) where.category = category;
    if (level) where.level = level;

    const [topics, total] = await Promise.all([
      this.prisma.learnTopic.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ category: 'asc' }, { level: 'asc' }, { order: 'asc' }],
      }),
      this.prisma.learnTopic.count({ where }),
    ]);

    return { topics, total, page, totalPages: Math.ceil(total / limit) };
  }

  async createLearnTopic(data: {
    slug: string;
    title: string;
    description: string;
    category: string;
    level: string;
    order: number;
    estimatedMinutes: number;
    learningObjectives: string[];
  }) {
    return this.prisma.learnTopic.create({
      data: {
        slug: data.slug,
        title: data.title,
        description: data.description,
        category: data.category as any,
        level: data.level as any,
        order: data.order,
        estimatedMinutes: data.estimatedMinutes,
        learningObjectives: data.learningObjectives,
      },
    });
  }

  async updateLearnTopic(id: string, data: {
    title?: string;
    description?: string;
    category?: string;
    level?: string;
    order?: number;
    estimatedMinutes?: number;
    learningObjectives?: string[];
    isActive?: boolean;
  }) {
    const update: any = {};
    if (data.title !== undefined) update.title = data.title;
    if (data.description !== undefined) update.description = data.description;
    if (data.category !== undefined) update.category = data.category;
    if (data.level !== undefined) update.level = data.level;
    if (data.order !== undefined) update.order = data.order;
    if (data.estimatedMinutes !== undefined) update.estimatedMinutes = data.estimatedMinutes;
    if (data.learningObjectives !== undefined) update.learningObjectives = data.learningObjectives;
    if (data.isActive !== undefined) update.isActive = data.isActive;

    return this.prisma.learnTopic.update({ where: { id }, data: update });
  }

  async deleteLearnTopic(id: string) {
    return this.prisma.learnTopic.delete({ where: { id } });
  }

  // ─── Activity ─────────────────────────────────────────────────────

  async getActivity(params: { page?: number; limit?: number }) {
    const { page = 1, limit = 50 } = params;
    const skip = (page - 1) * limit;

    const [recentUsers, recentSessions, recentSubscriptions, recentInterviews] = await Promise.all([
      this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
        select: { id: true, email: true, name: true, createdAt: true },
      }),
      this.prisma.designSession.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
        select: {
          id: true,
          title: true,
          mode: true,
          status: true,
          createdAt: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      this.prisma.subscription.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
        select: {
          id: true,
          planSlug: true,
          status: true,
          createdAt: true,
          cancelledAt: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      this.prisma.interviewResult.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
        select: {
          id: true,
          questionSlug: true,
          overallScore: true,
          createdAt: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
    ]);

    type ActivityItem = {
      type: string;
      timestamp: Date;
      data: any;
    };

    const activities: ActivityItem[] = [
      ...recentUsers.map((u) => ({
        type: 'signup' as const,
        timestamp: u.createdAt,
        data: u,
      })),
      ...recentSessions.map((s) => ({
        type: 'session' as const,
        timestamp: s.createdAt,
        data: s,
      })),
      ...recentSubscriptions.map((s) => ({
        type: s.cancelledAt ? 'subscription_cancelled' : 'subscription_created',
        timestamp: s.createdAt,
        data: s,
      })),
      ...recentInterviews.map((i) => ({
        type: 'interview' as const,
        timestamp: i.createdAt,
        data: i,
      })),
    ];

    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return {
      activities: activities.slice(0, limit),
      page,
    };
  }
}
