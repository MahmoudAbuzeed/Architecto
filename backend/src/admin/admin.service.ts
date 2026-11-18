import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { AuditService } from '../audit/audit.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import { emailHash } from '../common/utils/hash';
import { CATEGORY_META, CATEGORY_BRANCHES } from '../learn/learn-prompts';
import { CreditTransactionType, Prisma } from '@prisma/client';
import { parseJson } from '../common/parsers/parse-json';
import { CreditTransactionMetadataSchema } from './parsers/credit-transaction-metadata.schema';
import { getPlanBySlug } from '../subscription/plans.config';
import {
  SubscriptionService,
  DAYPASS_SUB_PREFIX,
  REFERRAL_SUB_PREFIX,
  isTimeboxedProGrant,
  isProcessorBackedSubscription,
} from '../subscription/subscription.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { cohortWhere, type DormantCohort } from '../lifecycle/dormant-cohorts';

/** Provenance of a Subscription row, derived from its providerSubscriptionId. */
export type SubscriptionGrantType =
  | 'paid'
  | 'daypass'
  | 'referral'
  | 'admin'
  | 'manual'
  | 'enterprise';

/**
 * Classify a subscription by how it was granted. Mirrors the prefix scheme owned
 * by SubscriptionService (daypass-/referral-/admin-/manual-/ent_); anything else
 * is a real processor-backed paid sub.
 */
export function subscriptionGrantType(
  providerSubscriptionId?: string | null,
): SubscriptionGrantType {
  const id = providerSubscriptionId ?? '';
  if (id.startsWith(DAYPASS_SUB_PREFIX)) return 'daypass';
  if (id.startsWith(REFERRAL_SUB_PREFIX)) return 'referral';
  if (id.startsWith('admin-')) return 'admin';
  if (id.startsWith('manual-')) return 'manual';
  if (id.startsWith('ent_')) return 'enterprise';
  return 'paid';
}

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private prisma: PrismaService,
    private creditsService: CreditsService,
    private auditService: AuditService,
    private mailService: MailService,
    private subscriptionService: SubscriptionService,
    private planLimitService: PlanLimitService,
  ) {}

  // ─── Dashboard Stats ──────────────────────────────────────────────

  async getStats() {
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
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
      this.prisma.designSession.count({
        where: { createdAt: { gte: startOfDay } },
      }),
      this.prisma.user.aggregate({ _sum: { totalCreditsUsed: true } }),
      this.prisma.interviewResult.count(),
    ]);

    const subscriptionsByPlan: Record<string, number> = {};
    let activeSubscriptions = 0;
    for (const s of subscriptions) {
      if (s.status === 'ACTIVE') {
        subscriptionsByPlan[s.planSlug] =
          (subscriptionsByPlan[s.planSlug] || 0) + s._count;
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
    cohort?: DormantCohort;
  }) {
    const {
      page = 1,
      limit = 20,
      search,
      planFilter,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      cohort,
    } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (planFilter) {
      if (planFilter === 'free') {
        where.subscription = { is: null };
      } else {
        where.subscription = { is: { planSlug: planFilter } };
      }
    }

    // Dormant cohorts (never started / went quiet): the exact definition the
    // founder check-in cron uses, nested under AND so its own OR/AND can't
    // collide with the search OR above.
    if (cohort) {
      where.AND = [cohortWhere(cohort, new Date(), { forSending: false })];
    }

    const orderBy: Prisma.UserOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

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
          isBanned: true,
          banReason: true,
          isEmailVerified: true,
          createdAt: true,
          lastLoginAt: true,
          activationCheckinSentAt: true,
          winbackCheckinSentAt: true,
          subscription: {
            select: {
              planSlug: true,
              status: true,
              creditsPerPeriod: true,
              billingCycle: true,
              currentPeriodStart: true,
              currentPeriodEnd: true,
              providerSubscriptionId: true,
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
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          avatarUrl: true,
          credits: true,
          totalCreditsUsed: true,
          bankedProReferralDays: true,
          isAdmin: true,
          isEmailVerified: true,
          createdAt: true,
          updatedAt: true,
          lastLoginAt: true,
          subscription: true,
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

      let learnerProfiles: unknown[] = [];
      try {
        learnerProfiles = await this.prisma.learnerProfile.findMany({
          where: { userId },
          select: {
            id: true,
            category: true,
            level: true,
            xp: true,
            currentStreak: true,
          },
        });
      } catch {
        // LearnerProfile table may not exist in older deployments
      }

      const [recentSessions, recentTransactions, interviewResults] =
        await Promise.all([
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

      // New "unlimited (fair use)" framing for the admin UI: whether a PAID user
      // has burned their invisible ceiling (degraded → Haiku), how the current
      // subscription was granted (paid / day pass / referral / managed), and how
      // many time-boxed Pro days remain. `credits` stays in the payload but is now
      // an internal fuel gauge, not the product's currency.
      const isDegraded = await this.planLimitService.isDegraded(userId);
      const access = this.deriveAccess(user.subscription, isDegraded);

      return {
        ...user,
        access,
        learnerProfiles,
        recentSessions,
        recentTransactions,
        interviewResults,
      };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      this.logger.error(`getUserDetail failed for ${userId}: ${err}`);
      throw new InternalServerErrorException('Failed to load user details');
    }
  }

  /**
   * Derive the new-model access summary from a subscription row. `proDaysLeft` is
   * only meaningful for time-boxed grants (day passes / referral rewards), which the
   * cron expires back to free at period end.
   */
  private deriveAccess(
    subscription: {
      planSlug: string;
      status: string;
      providerSubscriptionId: string;
      currentPeriodEnd: Date;
    } | null,
    isDegraded: boolean,
  ) {
    const grantType = subscriptionGrantType(
      subscription?.providerSubscriptionId,
    );
    let proDaysLeft: number | null = null;
    if (
      subscription &&
      subscription.status === 'ACTIVE' &&
      (grantType === 'daypass' || grantType === 'referral')
    ) {
      const ms = subscription.currentPeriodEnd.getTime() - Date.now();
      proDaysLeft = ms > 0 ? Math.ceil(ms / (24 * 60 * 60 * 1000)) : 0;
    }
    return { isDegraded, grantType, proDaysLeft };
  }

  async updateUserSubscription(userId: string, planSlug: string) {
    if (!planSlug || typeof planSlug !== 'string') {
      throw new BadRequestException('planSlug is required');
    }

    const allowedPlans = ['free', 'pro', 'pro-plus', 'team'] as const;
    const slug = planSlug.toLowerCase();
    if (!allowedPlans.includes(slug as (typeof allowedPlans)[number])) {
      throw new BadRequestException(`Invalid planSlug: ${planSlug}`);
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Internal credit allotment is derived from the plans config (single source of
    // truth) under the "unlimited (fair use)" model: free → 0 (creditless), paid
    // tiers get their monthly internal allotment. No magic numbers, and setting a
    // user to Free no longer hands them a phantom paid-sized balance.
    const credits = getPlanBySlug(slug)?.credits ?? 0;
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    try {
      const existing = await this.prisma.subscription.findUnique({
        where: { userId },
      });
      type SubscriptionRow = Awaited<
        ReturnType<typeof this.prisma.subscription.update>
      >;
      let subscription: SubscriptionRow;

      if (existing) {
        // Re-stamp the row as admin-managed unless it is a live processor sub.
        // Otherwise an admin grant inherits the old ID: a referral-/daypass- ID
        // gets the grant expired back to free by the time-boxed-grant cron (the
        // user sees "Upgrade" despite the admin plan), and a lapsed processor ID
        // makes checkout attempt an in-place change the processor rejects. An
        // ent_ ID would keep the row labelled as an enterprise grant.
        const oldId = existing.providerSubscriptionId ?? '';
        const liveProcessorSub =
          isProcessorBackedSubscription(oldId) &&
          (existing.status === 'ACTIVE' ||
            existing.status === 'PAUSED' ||
            existing.status === 'PAST_DUE');
        const restamp =
          isTimeboxedProGrant(oldId) ||
          oldId.startsWith('ent_') ||
          (isProcessorBackedSubscription(oldId) && !liveProcessorSub);
        subscription = await this.prisma.subscription.update({
          where: { userId },
          data: {
            planSlug: slug,
            status: 'ACTIVE',
            creditsPerPeriod: credits,
            currentPeriodStart: now,
            currentPeriodEnd: periodEnd,
            cancelledAt: null,
            ...(restamp
              ? {
                  providerSubscriptionId: `admin-${randomUUID()}`,
                  providerCustomerId: `admin-cust-${userId}`,
                }
              : {}),
          },
        });
      } else {
        subscription = await this.prisma.subscription.create({
          data: {
            userId,
            planSlug: slug,
            status: 'ACTIVE',
            providerSubscriptionId: `admin-${randomUUID()}`,
            providerCustomerId: `admin-cust-${userId}`,
            billingCycle: 'MONTHLY',
            creditsPerPeriod: credits,
            currentPeriodStart: now,
            currentPeriodEnd: periodEnd,
          },
        });
      }

      await this.prisma.user.update({
        where: { id: userId },
        data: { credits },
      });

      runInBackground(
        this.auditService.log({
          action: 'admin.update_subscription',
          resource: 'user',
          resourceId: userId,
          metadata: { planSlug: slug, userId },
        }),
        'audit.update_subscription',
        { logger: this.logger },
      );

      // Notify user about their plan upgrade. Moving someone to Free is not an
      // upgrade: the "you're officially <plan> royalty" email would congratulate
      // them on a downgrade.
      if (slug !== 'free') {
        const planNames: Record<string, string> = {
          pro: 'Pro',
          'pro-plus': 'Pro Plus',
          team: 'Team',
        };
        runInBackground(
          this.mailService.sendSubscriptionActivatedEmail(
            user.email,
            user.name,
            planNames[slug] ?? slug,
          ),
          'mail.sendSubscriptionActivatedEmail',
          { logger: this.logger },
        );
      }

      return subscription;
    } catch (err) {
      this.logger.error(`updateUserSubscription failed for ${userId}: ${err}`);
      throw new InternalServerErrorException('Failed to update subscription');
    }
  }

  async adjustCredits(userId: string, amount: number, description: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const newBalance = await this.creditsService.addCredits(
      userId,
      amount,
      CreditTransactionType.ADMIN_ADJUSTMENT,
      description ||
        `Admin adjustment: ${amount > 0 ? '+' : ''}${amount} credits`,
    );

    runInBackground(
      this.auditService.log({
        action: 'admin.adjust_credits',
        resource: 'user',
        resourceId: userId,
        metadata: { amount, userId },
      }),
      'audit.adjust_credits',
      { logger: this.logger },
    );

    // Notify user when credits are added
    if (amount > 0) {
      runInBackground(
        this.mailService.sendCreditsGrantedEmail(
          user.email,
          user.name,
          amount,
          description || 'Admin credit grant',
        ),
        'mail.sendCreditsGrantedEmail',
        { logger: this.logger },
      );
    }

    return { userId, newBalance, amount };
  }

  /**
   * Grant a user `days` of Pro access as a "day pass" — the new-model equivalent
   * of comping someone. Reuses the SubscriptionService machinery: if the user is
   * already paying the days are banked and activated by the cron when they lapse;
   * otherwise a non-renewing `daypass-` Pro grant is activated immediately (with
   * Pro's internal credits seeded so they aren't treated as degraded).
   */
  async grantProDays(userId: string, days: number, note?: string) {
    const d = Math.floor(Number(days));
    if (!Number.isFinite(d) || d <= 0) {
      throw new BadRequestException('days must be a positive integer');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const result = await this.subscriptionService.grantPurchasedProDays(
      userId,
      d,
    );

    runInBackground(
      this.auditService.log({
        action: 'admin.grant_pro_days',
        resource: 'user',
        resourceId: userId,
        metadata: {
          days: d,
          outcome: result.outcome,
          note: note ?? null,
          userId,
        },
      }),
      'audit.grant_pro_days',
      { logger: this.logger },
    );

    return { userId, days: d, ...result };
  }

  async toggleAdmin(userId: string, isAdmin: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const result = await this.prisma.user.update({
      where: { id: userId },
      data: { isAdmin },
      select: { id: true, email: true, name: true, isAdmin: true },
    });

    runInBackground(
      this.auditService.log({
        action: 'admin.toggle_admin',
        resource: 'user',
        resourceId: userId,
        metadata: { targetUserId: userId, isAdmin },
      }),
      'audit.toggle_admin',
      { logger: this.logger },
    );

    return result;
  }

  // ─── Subscriptions ────────────────────────────────────────────────

  async getSubscriptions(params: {
    page?: number;
    limit?: number;
    planFilter?: string;
    statusFilter?: string;
  }) {
    try {
      const { page = 1, limit = 20, planFilter, statusFilter } = params;
      const skip = Math.max(0, (page - 1) * limit);
      const take = Math.min(100, Math.max(1, limit));

      const where: Record<string, unknown> = {};
      if (planFilter && typeof planFilter === 'string')
        where.planSlug = planFilter;
      const validStatuses = [
        'ACTIVE',
        'CANCELLED',
        'PAST_DUE',
        'PAUSED',
        'EXPIRED',
      ];
      if (
        statusFilter &&
        typeof statusFilter === 'string' &&
        validStatuses.includes(statusFilter.toUpperCase())
      ) {
        where.status = statusFilter.toUpperCase();
      }

      const [subscriptions, total] = await Promise.all([
        this.prisma.subscription.findMany({
          where,
          skip,
          take,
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
        free: 0,
        pro: 29,
        'pro-plus': 49,
        team: 149,
        enterprise: 0,
      };
      const activeByPlan: { planSlug: string; _count: number }[] = [];
      let estimatedMRR = 0;
      try {
        const groupResult = await this.prisma.subscription.groupBy({
          by: ['planSlug'],
          where: { status: 'ACTIVE' },
          _count: { planSlug: true },
        });
        for (const g of groupResult) {
          const slug = g.planSlug ?? 'free';
          const price = planPrices[slug] ?? 0;
          const count =
            typeof (g._count as { planSlug?: number }).planSlug === 'number'
              ? (g._count as { planSlug: number }).planSlug
              : 0;
          estimatedMRR += price * count;
          activeByPlan.push({ planSlug: slug, _count: count });
        }
      } catch (groupErr) {
        this.logger.warn(`getSubscriptions groupBy failed: ${groupErr}`);
      }

      return {
        subscriptions,
        total,
        page,
        totalPages: Math.ceil(total / take) || 1,
        estimatedMRR,
        activeByPlan,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const stack = err instanceof Error ? err.stack : undefined;
      this.logger.error(`getSubscriptions failed: ${msg}`, stack);
      throw new InternalServerErrorException('Failed to load subscriptions');
    }
  }

  // ─── AI Cost ──────────────────────────────────────────────────────

  async getAICost(params: { startDate?: string; endDate?: string }) {
    const now = new Date();
    const start = params.startDate
      ? new Date(params.startDate)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = params.endDate ? new Date(params.endDate) : now;

    const transactions = await this.prisma.creditTransaction.findMany({
      where: {
        type: CreditTransactionType.USAGE,
        createdAt: { gte: start, lte: end },
        metadata: { not: Prisma.JsonNull },
      },
      select: {
        amount: true,
        metadata: true,
        createdAt: true,
      },
    });

    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let totalCreditsUsed = 0;
    let totalCacheReadTokens = 0;
    let totalCacheCreationTokens = 0;
    let totalEstimatedCacheSavings = 0;
    const byModel: Record<
      string,
      { inputTokens: number; outputTokens: number; cost: number; count: number }
    > = {};
    // Per-feature breakdown (chat_learn, chat_design, walkthrough_generate, …).
    // Same shape as byModel plus cache fields so we can show a per-feature
    // cache hit-rate and prove which features the caching levers actually moved.
    const byFeature: Record<
      string,
      {
        inputTokens: number;
        outputTokens: number;
        cacheReadTokens: number;
        cacheCreationTokens: number;
        cost: number;
        count: number;
      }
    > = {};

    for (const tx of transactions) {
      const meta = parseJson(
        CreditTransactionMetadataSchema,
        tx.metadata,
        'admin.aiCost.txMetadata',
        {},
      );

      const inputTokens = meta.inputTokens ?? 0;
      const outputTokens = meta.outputTokens ?? 0;
      const cacheReadTokens = meta.cacheReadInputTokens ?? 0;
      const cacheCreationTokens = meta.cacheCreationInputTokens ?? 0;
      const model = meta.model ?? 'unknown';

      totalInputTokens += inputTokens;
      totalOutputTokens += outputTokens;
      totalCacheReadTokens += cacheReadTokens;
      totalCacheCreationTokens += cacheCreationTokens;
      totalCreditsUsed += Math.abs(tx.amount);
      // What these cache reads would have cost at full input price, minus the
      // ~10% they actually cost = the savings prompt caching delivered.
      totalEstimatedCacheSavings +=
        (cacheReadTokens / 1_000_000) * this.aiRates(model).input * 0.9;

      const txCost = this.calculateAiCost(
        inputTokens,
        outputTokens,
        model,
        cacheReadTokens,
        cacheCreationTokens,
      );

      if (!byModel[model]) {
        byModel[model] = { inputTokens: 0, outputTokens: 0, cost: 0, count: 0 };
      }
      byModel[model].inputTokens += inputTokens;
      byModel[model].outputTokens += outputTokens;
      byModel[model].count += 1;
      byModel[model].cost += txCost;

      const feature = meta.feature ?? 'unknown';
      if (!byFeature[feature]) {
        byFeature[feature] = {
          inputTokens: 0,
          outputTokens: 0,
          cacheReadTokens: 0,
          cacheCreationTokens: 0,
          cost: 0,
          count: 0,
        };
      }
      byFeature[feature].inputTokens += inputTokens;
      byFeature[feature].outputTokens += outputTokens;
      byFeature[feature].cacheReadTokens += cacheReadTokens;
      byFeature[feature].cacheCreationTokens += cacheCreationTokens;
      byFeature[feature].cost += txCost;
      byFeature[feature].count += 1;
    }

    // Derive a per-feature cache hit-rate + round cost for display. Hit-rate uses
    // the same definition as the global metric: reads / (fresh input + writes + reads).
    const byFeatureSummary = Object.fromEntries(
      Object.entries(byFeature).map(([feature, f]) => {
        const cacheable =
          f.inputTokens + f.cacheCreationTokens + f.cacheReadTokens;
        return [
          feature,
          {
            ...f,
            cost: Math.round(f.cost * 100) / 100,
            cacheHitRate:
              cacheable > 0
                ? Math.round((f.cacheReadTokens / cacheable) * 10000) / 10000
                : 0,
          },
        ];
      }),
    );

    const totalEstimatedCost = Object.values(byModel).reduce(
      (sum, m) => sum + m.cost,
      0,
    );

    // Prompt-cache effectiveness. Hit-rate = cached reads / all cacheable input
    // (fresh input + cache writes + cache reads).
    const cacheableInputTokens =
      totalInputTokens + totalCacheCreationTokens + totalCacheReadTokens;
    const cacheHitRate =
      cacheableInputTokens > 0
        ? totalCacheReadTokens / cacheableInputTokens
        : 0;

    const activeSubscriptions = await this.prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      select: { planSlug: true },
    });

    const planPrices: Record<string, number> = {
      pro: 19,
      'pro-plus': 39,
      team: 79,
    };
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
      byFeature: byFeatureSummary,
      transactionCount: transactions.length,
      // Prompt-cache effectiveness for the period.
      cache: {
        readTokens: totalCacheReadTokens,
        creationTokens: totalCacheCreationTokens,
        hitRate: Math.round(cacheHitRate * 10000) / 10000,
        estimatedSavings: Math.round(totalEstimatedCacheSavings * 100) / 100,
      },
    };
  }

  // ─── Per-user AI Usage ─────────────────────────────────────────────

  async getTopAiUsers(params: {
    startDate?: string;
    endDate?: string;
    limit?: number;
  }) {
    const { start, end } = this.resolveAiDateRange(
      params.startDate,
      params.endDate,
    );
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);

    const transactions = await this.prisma.creditTransaction.findMany({
      where: {
        type: CreditTransactionType.USAGE,
        createdAt: { gte: start, lte: end },
      },
      select: {
        amount: true,
        metadata: true,
        createdAt: true,
        userId: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            credits: true,
            totalCreditsUsed: true,
          },
        },
      },
    });

    type PerUser = {
      user: {
        id: string;
        email: string;
        name: string | null;
        credits: number;
        totalCreditsUsed: number;
      };
      creditsInPeriod: number;
      inputTokens: number;
      outputTokens: number;
      estimatedCost: number;
      txCount: number;
      lastActivity: Date;
      featureTally: Map<string, number>;
      modelTally: Map<string, number>;
    };

    const byUser = new Map<string, PerUser>();
    for (const tx of transactions) {
      if (!tx.user) continue;
      const meta = (tx.metadata as Record<string, unknown> | null) ?? {};
      const inputTokens = Number(meta.inputTokens ?? 0) || 0;
      const outputTokens = Number(meta.outputTokens ?? 0) || 0;
      const model = (meta.model as string) || 'unknown';
      const feature = (meta.feature as string) || 'unknown';

      let entry = byUser.get(tx.userId);
      if (!entry) {
        entry = {
          user: tx.user,
          creditsInPeriod: 0,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCost: 0,
          txCount: 0,
          lastActivity: tx.createdAt,
          featureTally: new Map(),
          modelTally: new Map(),
        };
        byUser.set(tx.userId, entry);
      }
      entry.creditsInPeriod += Math.abs(tx.amount);
      entry.inputTokens += inputTokens;
      entry.outputTokens += outputTokens;
      entry.estimatedCost += this.calculateAiCost(
        inputTokens,
        outputTokens,
        model,
      );
      entry.txCount += 1;
      if (tx.createdAt > entry.lastActivity) entry.lastActivity = tx.createdAt;
      entry.featureTally.set(
        feature,
        (entry.featureTally.get(feature) ?? 0) + Math.abs(tx.amount),
      );
      entry.modelTally.set(
        model,
        (entry.modelTally.get(model) ?? 0) + Math.abs(tx.amount),
      );
    }

    const topKey = (m: Map<string, number>): string => {
      let best = 'unknown';
      let bestVal = -1;
      for (const [k, v] of m) {
        if (v > bestVal) {
          best = k;
          bestVal = v;
        }
      }
      return best;
    };

    const users = Array.from(byUser.values())
      .sort((a, b) => b.creditsInPeriod - a.creditsInPeriod)
      .slice(0, limit)
      .map((e) => ({
        userId: e.user.id,
        email: e.user.email,
        name: e.user.name,
        currentCredits: e.user.credits,
        totalCreditsUsed: e.user.totalCreditsUsed,
        creditsInPeriod: e.creditsInPeriod,
        inputTokens: e.inputTokens,
        outputTokens: e.outputTokens,
        estimatedCost: Math.round(e.estimatedCost * 10000) / 10000,
        transactionCount: e.txCount,
        lastActivity: e.lastActivity,
        topFeature: topKey(e.featureTally),
        topModel: topKey(e.modelTally),
      }));

    return {
      period: { start, end },
      totalUsers: byUser.size,
      users,
    };
  }

  async getAiUsageByFeature(params: { startDate?: string; endDate?: string }) {
    const { start, end } = this.resolveAiDateRange(
      params.startDate,
      params.endDate,
    );

    const transactions = await this.prisma.creditTransaction.findMany({
      where: {
        type: CreditTransactionType.USAGE,
        createdAt: { gte: start, lte: end },
      },
      select: { amount: true, metadata: true },
    });

    const byFeature: Record<
      string,
      {
        credits: number;
        inputTokens: number;
        outputTokens: number;
        estimatedCost: number;
        txCount: number;
      }
    > = {};

    for (const tx of transactions) {
      const meta = (tx.metadata as Record<string, unknown> | null) ?? {};
      const feature = (meta.feature as string) || 'unknown';
      const inputTokens = Number(meta.inputTokens ?? 0) || 0;
      const outputTokens = Number(meta.outputTokens ?? 0) || 0;
      const model = (meta.model as string) || 'unknown';

      if (!byFeature[feature]) {
        byFeature[feature] = {
          credits: 0,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCost: 0,
          txCount: 0,
        };
      }
      byFeature[feature].credits += Math.abs(tx.amount);
      byFeature[feature].inputTokens += inputTokens;
      byFeature[feature].outputTokens += outputTokens;
      byFeature[feature].estimatedCost += this.calculateAiCost(
        inputTokens,
        outputTokens,
        model,
      );
      byFeature[feature].txCount += 1;
    }

    const features = Object.entries(byFeature)
      .map(([feature, agg]) => ({
        feature,
        ...agg,
        estimatedCost: Math.round(agg.estimatedCost * 10000) / 10000,
      }))
      .sort((a, b) => b.credits - a.credits);

    return {
      period: { start, end },
      features,
      transactionCount: transactions.length,
    };
  }

  async getUserAiUsage(
    userId: string,
    params: { startDate?: string; endDate?: string },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        credits: true,
        totalCreditsUsed: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    const { start, end } = this.resolveAiDateRange(
      params.startDate,
      params.endDate,
      30,
    );

    const transactions = await this.prisma.creditTransaction.findMany({
      where: {
        userId,
        type: CreditTransactionType.USAGE,
        createdAt: { gte: start, lte: end },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totals = {
      credits: 0,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCost: 0,
      txCount: transactions.length,
    };
    type Bucket = {
      credits: number;
      inputTokens: number;
      outputTokens: number;
      estimatedCost: number;
      txCount: number;
    };
    const byFeature: Record<string, Bucket> = {};
    const byModel: Record<string, Bucket> = {};
    const dailyMap = new Map<
      string,
      { credits: number; inputTokens: number; outputTokens: number }
    >();

    for (const tx of transactions) {
      const meta = (tx.metadata as Record<string, unknown> | null) ?? {};
      const inputTokens = Number(meta.inputTokens ?? 0) || 0;
      const outputTokens = Number(meta.outputTokens ?? 0) || 0;
      const model = (meta.model as string) || 'unknown';
      const feature = (meta.feature as string) || 'unknown';
      const credits = Math.abs(tx.amount);
      const cost = this.calculateAiCost(inputTokens, outputTokens, model);

      totals.credits += credits;
      totals.inputTokens += inputTokens;
      totals.outputTokens += outputTokens;
      totals.estimatedCost += cost;

      if (!byFeature[feature]) {
        byFeature[feature] = {
          credits: 0,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCost: 0,
          txCount: 0,
        };
      }
      byFeature[feature].credits += credits;
      byFeature[feature].inputTokens += inputTokens;
      byFeature[feature].outputTokens += outputTokens;
      byFeature[feature].estimatedCost += cost;
      byFeature[feature].txCount += 1;

      if (!byModel[model]) {
        byModel[model] = {
          credits: 0,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCost: 0,
          txCount: 0,
        };
      }
      byModel[model].credits += credits;
      byModel[model].inputTokens += inputTokens;
      byModel[model].outputTokens += outputTokens;
      byModel[model].estimatedCost += cost;
      byModel[model].txCount += 1;

      const dayKey = tx.createdAt.toISOString().slice(0, 10);
      const dayEntry = dailyMap.get(dayKey) ?? {
        credits: 0,
        inputTokens: 0,
        outputTokens: 0,
      };
      dayEntry.credits += credits;
      dayEntry.inputTokens += inputTokens;
      dayEntry.outputTokens += outputTokens;
      dailyMap.set(dayKey, dayEntry);
    }

    // Zero-fill missing days across the range
    const daily: Array<{
      date: string;
      credits: number;
      inputTokens: number;
      outputTokens: number;
    }> = [];
    const cursor = new Date(start);
    cursor.setUTCHours(0, 0, 0, 0);
    const last = new Date(end);
    last.setUTCHours(0, 0, 0, 0);
    while (cursor <= last) {
      const key = cursor.toISOString().slice(0, 10);
      const row = dailyMap.get(key) ?? {
        credits: 0,
        inputTokens: 0,
        outputTokens: 0,
      };
      daily.push({ date: key, ...row });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const recent = transactions.slice(0, 50).map((tx) => {
      const meta = (tx.metadata as Record<string, unknown> | null) ?? {};
      return {
        id: tx.id,
        createdAt: tx.createdAt,
        feature: (meta.feature as string) ?? null,
        model: (meta.model as string) ?? null,
        inputTokens: Number(meta.inputTokens ?? 0) || 0,
        outputTokens: Number(meta.outputTokens ?? 0) || 0,
        credits: Math.abs(tx.amount),
        sessionId: (meta.sessionId as string) ?? null,
        description: tx.description,
      };
    });

    const round = (n: number) => Math.round(n * 10000) / 10000;
    const normalize = (obj: Record<string, Bucket>): Record<string, Bucket> =>
      Object.fromEntries(
        Object.entries(obj).map(([k, v]) => [
          k,
          { ...v, estimatedCost: round(v.estimatedCost) },
        ]),
      );

    return {
      user,
      period: { start, end },
      totals: { ...totals, estimatedCost: round(totals.estimatedCost) },
      byFeature: normalize(byFeature),
      byModel: normalize(byModel),
      daily,
      recent,
    };
  }

  private resolveAiDateRange(
    startDate?: string,
    endDate?: string,
    defaultDaysBack = 0,
  ): { start: Date; end: Date } {
    const end = endDate ? new Date(endDate) : new Date();
    let start: Date;
    if (startDate) {
      start = new Date(startDate);
    } else if (defaultDaysBack > 0) {
      start = new Date(end);
      start.setDate(start.getDate() - defaultDaysBack);
    } else {
      start = new Date(end.getFullYear(), end.getMonth(), 1);
    }
    return { start, end };
  }

  /** Resolve {input, output} $/M-token rates for a model string, with a fuzzy
   * fallback and a final default of Sonnet pricing for unknown models. */
  private aiRates(model: string): { input: number; output: number } {
    const direct = AdminService.AI_PRICING[model];
    if (direct) return direct;
    const fuzzy = Object.entries(AdminService.AI_PRICING).find(([key]) =>
      model.toLowerCase().includes(key.toLowerCase().replace('claude-', '')),
    );
    return fuzzy ? fuzzy[1] : AdminService.AI_PRICING['claude-sonnet-4-6'];
  }

  private calculateAiCost(
    inputTokens: number,
    outputTokens: number,
    model: string,
    cacheReadTokens = 0,
    cacheCreationTokens = 0,
  ): number {
    const rates = this.aiRates(model);
    // Anthropic prompt-cache pricing (relative to base input rate): cache reads
    // bill at ~10%, cache writes at a premium (~1.25x for 5m, ~2x for 1h). We
    // use 1.25x as a simplified write rate. `inputTokens` already excludes
    // cached tokens, so these are additive — and were previously ignored,
    // under-counting the true cost when caching is active.
    return (
      (inputTokens / 1_000_000) * rates.input +
      (cacheReadTokens / 1_000_000) * rates.input * 0.1 +
      (cacheCreationTokens / 1_000_000) * rates.input * 1.25 +
      (outputTokens / 1_000_000) * rates.output
    );
  }

  private static readonly AI_PRICING: Record<
    string,
    { input: number; output: number }
  > = {
    'claude-sonnet-4-6': { input: 3, output: 15 },
    'claude-opus-4-8': { input: 5, output: 25 },
    // Retired/older models — retained so historical usage records still price correctly.
    'claude-sonnet-4-20250514': { input: 3, output: 15 },
    'claude-opus-4-6': { input: 15, output: 75 },
    'claude-haiku-4-5-20251001': { input: 1, output: 5 },
    'claude-sonnet': { input: 3, output: 15 },
    'claude-3-5-sonnet': { input: 3, output: 15 },
    'claude-3-5-sonnet-20241022': { input: 3, output: 15 },
    'claude-opus': { input: 15, output: 75 },
    'claude-3-opus': { input: 15, output: 75 },
  };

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

  async updateTemplate(
    id: string,
    data: { isPublic?: boolean; isFeatured?: boolean; category?: string },
  ) {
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

  async updateQuestion(
    id: string,
    data: { isActive?: boolean; difficulty?: string },
  ) {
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

  async getLearnTopics(params: {
    category?: string;
    level?: string;
    page?: number;
    limit?: number;
  }) {
    const { category, level, page = 1, limit = 50 } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.LearnTopicWhereInput = {};
    if (category)
      where.category = category as Prisma.LearnTopicWhereInput['category'];
    if (level) where.level = level as Prisma.LearnTopicWhereInput['level'];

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
        category: data.category as Prisma.LearnTopicCreateInput['category'],
        level: data.level as Prisma.LearnTopicCreateInput['level'],
        order: data.order,
        estimatedMinutes: data.estimatedMinutes,
        learningObjectives: data.learningObjectives,
      },
    });
  }

  async updateLearnTopic(
    id: string,
    data: {
      title?: string;
      description?: string;
      category?: string;
      level?: string;
      order?: number;
      estimatedMinutes?: number;
      learningObjectives?: string[];
      isActive?: boolean;
    },
  ) {
    const update: Prisma.LearnTopicUpdateInput = {};
    if (data.title !== undefined) update.title = data.title;
    if (data.description !== undefined) update.description = data.description;
    if (data.category !== undefined)
      update.category =
        data.category as Prisma.LearnTopicUpdateInput['category'];
    if (data.level !== undefined)
      update.level = data.level as Prisma.LearnTopicUpdateInput['level'];
    if (data.order !== undefined) update.order = data.order;
    if (data.estimatedMinutes !== undefined)
      update.estimatedMinutes = data.estimatedMinutes;
    if (data.learningObjectives !== undefined)
      update.learningObjectives = data.learningObjectives;
    if (data.isActive !== undefined) update.isActive = data.isActive;

    return this.prisma.learnTopic.update({ where: { id }, data: update });
  }

  async deleteLearnTopic(id: string) {
    return this.prisma.learnTopic.delete({ where: { id } });
  }

  // ─── Category Config ───────────────────────────────────────────────

  async getCategoryConfigs() {
    const configs = await this.prisma.categoryConfig.findMany({
      orderBy: { slug: 'asc' },
    });
    const configMap = new Map(configs.map((c) => [c.slug, c]));

    const allSlugs = Object.keys(CATEGORY_META);
    // Find which branch each category belongs to
    const branchMap = new Map<string, string>();
    for (const branch of CATEGORY_BRANCHES) {
      for (const cat of branch.categories) {
        branchMap.set(cat, branch.label);
      }
    }

    return allSlugs.map((slug) => {
      const config = configMap.get(slug);
      const meta = CATEGORY_META[slug as keyof typeof CATEGORY_META];
      return {
        slug,
        name: meta?.name ?? slug,
        branch: branchMap.get(slug) ?? 'Unknown',
        isHidden: config?.isHidden ?? false,
        isFree: config?.isFree ?? null,
        sortOrder: config?.sortOrder ?? null,
      };
    });
  }

  async updateCategoryConfig(
    slug: string,
    data: { isHidden?: boolean; isFree?: boolean; sortOrder?: number },
  ) {
    return this.prisma.categoryConfig.upsert({
      where: { slug },
      create: { slug, ...data },
      update: data,
    });
  }

  // ─── Activity ─────────────────────────────────────────────────────

  async getActivity(params: { page?: number; limit?: number }) {
    const { page = 1, limit = 50 } = params;
    const skip = (page - 1) * limit;

    const [recentUsers, recentSessions, recentSubscriptions, recentInterviews] =
      await Promise.all([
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

  // ─── Enterprise Accounts ──────────────────────────────────────────────

  async listEnterprises(params: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    const { page = 1, limit = 20, status } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.EnterpriseAccountWhereInput = {};
    if (status)
      where.status = status as Prisma.EnterpriseAccountWhereInput['status'];

    const [items, total] = await Promise.all([
      this.prisma.enterpriseAccount.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          team: {
            select: {
              id: true,
              name: true,
              inviteCode: true,
              _count: { select: { members: true } },
            },
          },
          inquiry: {
            select: { id: true, name: true, email: true, company: true },
          },
        },
      }),
      this.prisma.enterpriseAccount.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getEnterprise(id: string) {
    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { id },
      include: {
        team: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    credits: true,
                    totalCreditsUsed: true,
                  },
                },
              },
              orderBy: { joinedAt: 'asc' },
            },
          },
        },
        inquiry: {
          select: {
            id: true,
            name: true,
            email: true,
            company: true,
            teamSize: true,
          },
        },
      },
    });

    if (!enterprise)
      throw new NotFoundException('Enterprise account not found');
    return enterprise;
  }

  async getEnterpriseUsage(id: string) {
    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { id },
      include: {
        team: {
          include: {
            members: {
              select: {
                userId: true,
                user: { select: { name: true, email: true } },
              },
            },
          },
        },
      },
    });

    if (!enterprise)
      throw new NotFoundException('Enterprise account not found');
    if (!enterprise.team) {
      return {
        totalSessions: 0,
        totalInterviews: 0,
        totalCreditsUsed: 0,
        perMember: [],
      };
    }

    const memberIds = enterprise.team.members.map((m) => m.userId);

    const [totalSessions, totalInterviews, perMember] = await Promise.all([
      this.prisma.designSession.count({ where: { userId: { in: memberIds } } }),
      this.prisma.interviewResult.count({
        where: { userId: { in: memberIds } },
      }),
      Promise.all(
        enterprise.team.members.map(async (m) => {
          const [sessions, interviews, creditsUsed] = await Promise.all([
            this.prisma.designSession.count({ where: { userId: m.userId } }),
            this.prisma.interviewResult.count({ where: { userId: m.userId } }),
            this.prisma.user.findUnique({
              where: { id: m.userId },
              select: { totalCreditsUsed: true, credits: true },
            }),
          ]);
          const sessionsByMode = await this.prisma.designSession.groupBy({
            by: ['mode'],
            where: { userId: m.userId },
            _count: true,
          });
          return {
            userId: m.userId,
            name: m.user.name,
            email: m.user.email,
            sessions,
            interviews,
            creditsUsed: creditsUsed?.totalCreditsUsed ?? 0,
            creditsRemaining: creditsUsed?.credits ?? 0,
            sessionsByMode: sessionsByMode.reduce(
              (acc, s) => ({ ...acc, [s.mode]: s._count }),
              {} as Record<string, number>,
            ),
          };
        }),
      ),
    ]);

    const totalCreditsUsed = perMember.reduce(
      (sum, m) => sum + m.creditsUsed,
      0,
    );

    return { totalSessions, totalInterviews, totalCreditsUsed, perMember };
  }

  async provisionEnterprise(data: {
    name: string;
    contactName: string;
    contactEmail: string;
    maxSeats: number;
    creditsPerSeat: number;
    billingCycle: string;
    contractStartDate: string;
    contractEndDate?: string;
    notes?: string;
    inquiryId?: string;
  }) {
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existingSlug = await this.prisma.enterpriseAccount.findUnique({
      where: { slug },
    });
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    // Find or create the owner user account
    let ownerUser = await this.prisma.user.findUnique({
      where: { email: data.contactEmail },
    });
    if (!ownerUser) {
      ownerUser = await this.prisma.user.create({
        data: {
          email: data.contactEmail,
          name: data.contactName,
          password: '',
          credits: 0,
        },
      });
    }

    // Create the team
    const teamSlug = `${finalSlug}-team`;
    const team = await this.prisma.team.create({
      data: {
        name: data.name,
        slug: teamSlug,
        ownerId: ownerUser.id,
        members: {
          create: { userId: ownerUser.id, role: 'OWNER' },
        },
      },
    });

    // Assign enterprise subscription to the owner
    const totalCredits = data.maxSeats * data.creditsPerSeat;
    await this.prisma.subscription.upsert({
      where: { userId: ownerUser.id },
      update: {
        planSlug: 'enterprise',
        status: 'ACTIVE',
        creditsPerPeriod: totalCredits,
        currentPeriodStart: new Date(data.contractStartDate),
        currentPeriodEnd: data.contractEndDate
          ? new Date(data.contractEndDate)
          : new Date('2099-12-31'),
      },
      create: {
        userId: ownerUser.id,
        planSlug: 'enterprise',
        status: 'ACTIVE',
        providerSubscriptionId: `ent_${Date.now()}`,
        providerCustomerId: `ent_cust_${Date.now()}`,
        billingCycle: 'ANNUAL',
        creditsPerPeriod: totalCredits,
        currentPeriodStart: new Date(data.contractStartDate),
        currentPeriodEnd: data.contractEndDate
          ? new Date(data.contractEndDate)
          : new Date('2099-12-31'),
      },
    });

    // Grant credits
    await this.creditsService.addCredits(
      ownerUser.id,
      totalCredits,
      CreditTransactionType.ADMIN_ADJUSTMENT,
      'Enterprise account provisioned',
    );
    await this.prisma.user.update({
      where: { id: ownerUser.id },
      data: { credits: totalCredits },
    });

    // Create the enterprise account record
    const enterprise = await this.prisma.enterpriseAccount.create({
      data: {
        name: data.name,
        slug: finalSlug,
        contactName: data.contactName,
        contactEmail: data.contactEmail,
        teamId: team.id,
        maxSeats: data.maxSeats,
        creditsPerSeat: data.creditsPerSeat,
        totalCredits,
        billingCycle: data.billingCycle,
        contractStartDate: new Date(data.contractStartDate),
        contractEndDate: data.contractEndDate
          ? new Date(data.contractEndDate)
          : null,
        notes: data.notes,
        inquiryId: data.inquiryId || null,
      },
      include: { team: { select: { id: true, inviteCode: true } } },
    });

    // Update inquiry status if linked
    if (data.inquiryId) {
      await this.prisma.contactInquiry.update({
        where: { id: data.inquiryId },
        data: { status: 'provisioned' },
      });
    }

    runInBackground(
      this.auditService.log({
        action: 'admin.provision_enterprise',
        resource: 'enterprise',
        resourceId: enterprise.id,
        metadata: { name: data.name },
      }),
      'audit.provision_enterprise',
      { logger: this.logger },
    );

    return enterprise;
  }

  async updateEnterprise(
    id: string,
    data: {
      name?: string;
      maxSeats?: number;
      creditsPerSeat?: number;
      billingCycle?: string;
      contractEndDate?: string | null;
      status?: string;
      notes?: string;
    },
  ) {
    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { id },
    });
    if (!enterprise)
      throw new NotFoundException('Enterprise account not found');

    const update: Prisma.EnterpriseAccountUpdateInput = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.maxSeats !== undefined) update.maxSeats = data.maxSeats;
    if (data.billingCycle !== undefined)
      update.billingCycle =
        data.billingCycle as Prisma.EnterpriseAccountUpdateInput['billingCycle'];
    if (data.contractEndDate !== undefined)
      update.contractEndDate = data.contractEndDate
        ? new Date(data.contractEndDate)
        : null;
    if (data.status !== undefined)
      update.status =
        data.status as Prisma.EnterpriseAccountUpdateInput['status'];
    if (data.notes !== undefined) update.notes = data.notes;

    if (data.creditsPerSeat !== undefined) {
      update.creditsPerSeat = data.creditsPerSeat;
      const newTotal =
        (data.maxSeats ?? enterprise.maxSeats) * data.creditsPerSeat;
      update.totalCredits = newTotal;
    } else if (data.maxSeats !== undefined) {
      const newTotal = data.maxSeats * enterprise.creditsPerSeat;
      update.totalCredits = newTotal;
    }

    return this.prisma.enterpriseAccount.update({
      where: { id },
      data: update,
    });
  }

  // ─── Bulk User Management ──────────────────────────────────────────

  async bulkInviteUsers(
    emails: string[],
    teamId?: string,
  ): Promise<{ invited: string[]; skipped: string[]; errors: string[] }> {
    const invited: string[] = [];
    const skipped: string[] = [];
    const errors: string[] = [];

    for (const email of emails) {
      try {
        const existing = await this.prisma.user.findUnique({
          where: { email },
        });
        if (existing) {
          skipped.push(email);
          continue;
        }

        const tempPassword = crypto.randomBytes(12).toString('hex');
        const hashedPassword = await bcrypt.hash(tempPassword, 12);

        const user = await this.prisma.user.create({
          data: {
            email,
            name: email.split('@')[0],
            password: hashedPassword,
            isEmailVerified: false,
            emailVerificationToken: crypto.randomBytes(32).toString('hex'),
            emailVerificationExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });

        // Add to team if specified
        if (teamId) {
          await this.prisma.teamMember.create({
            data: { teamId, userId: user.id, role: 'MEMBER' },
          });
        }

        // Send verification email to invited user
        runInBackground(
          this.mailService.sendVerificationEmail(
            email,
            user.name,
            user.emailVerificationToken!,
          ),
          'mail.sendVerificationEmail',
          { logger: this.logger },
        );

        invited.push(email);
      } catch (err) {
        errors.push(
          `${email}: ${err instanceof Error ? err.message : 'Unknown error'}`,
        );
      }
    }

    runInBackground(
      this.auditService.log({
        action: 'admin.bulk_invite',
        metadata: { count: invited.length },
      }),
      'audit.bulk_invite',
      { logger: this.logger },
    );

    return { invited, skipped, errors };
  }

  async bulkAdjustCredits(
    userIds: string[],
    amount: number,
    reason: string,
  ): Promise<{ updated: number }> {
    let updated = 0;
    for (const userId of userIds) {
      try {
        await this.prisma.user.update({
          where: { id: userId },
          data: { credits: { increment: amount } },
        });
        await this.prisma.creditTransaction.create({
          data: {
            userId,
            amount,
            type: 'ADMIN_ADJUSTMENT',
            description: reason,
          },
        });
        updated++;
      } catch {
        /* skip non-existent users */
      }
    }
    return { updated };
  }

  async adjustEnterpriseCredits(
    id: string,
    data: { amount: number; description: string; applyToAll: boolean },
  ) {
    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { id },
      include: { team: { include: { members: { select: { userId: true } } } } },
    });
    if (!enterprise)
      throw new NotFoundException('Enterprise account not found');
    if (!enterprise.team)
      throw new NotFoundException('No team linked to this enterprise account');

    const memberIds = data.applyToAll
      ? enterprise.team.members.map((m) => m.userId)
      : [
          enterprise.team.members.find(
            (m) => m.userId === enterprise.contactEmail,
          )?.userId ?? enterprise.team.members[0]?.userId,
        ];

    const results = await Promise.all(
      memberIds
        .filter(Boolean)
        .map((userId) =>
          this.creditsService.addCredits(
            userId,
            data.amount,
            CreditTransactionType.ADMIN_ADJUSTMENT,
            data.description,
          ),
        ),
    );

    return { adjusted: results.length };
  }

  // ─── User Ban/Block ──────────────────────────────────────────────

  async toggleBan(userId: string, isBanned: boolean, reason?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, isAdmin: true },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.isAdmin) throw new BadRequestException('Cannot ban an admin user');

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        isBanned,
        banReason: isBanned ? reason || null : null,
        bannedAt: isBanned ? new Date() : null,
      },
      select: { id: true, isBanned: true, banReason: true, bannedAt: true },
    });

    runInBackground(
      this.auditService.log({
        action: isBanned ? 'admin.ban_user' : 'admin.unban_user',
        resource: 'user',
        resourceId: userId,
        metadata: { reason, userName: user.name, userEmail: user.email },
      }),
      'audit.toggle_ban',
      { logger: this.logger },
    );

    this.logger.log(
      `User ${user.email} ${isBanned ? 'banned' : 'unbanned'}${reason ? `: ${reason}` : ''}`,
    );

    return updated;
  }

  // ─── Anti-abuse: entitlement clearing + monitoring ───────────────

  /**
   * Clear the durable free-tier tombstone for an email (support/appeal escape
   * hatch). Sets clearedAt so plan-limit enforcement ignores it, restoring a
   * fresh free tier. Accepts the raw email and hashes it server-side; the email
   * itself is never persisted here.
   */
  async clearFreeTierEntitlement(email: string, adminId: string) {
    if (!email) throw new BadRequestException('Email is required');
    const hash = emailHash(email);
    const result = await this.prisma.freeTierEntitlement.updateMany({
      where: { emailHash: hash, clearedAt: null },
      data: { clearedAt: new Date(), clearedByAdminId: adminId },
    });

    runInBackground(
      this.auditService.log({
        userId: adminId,
        action: 'admin.clear_entitlement',
        resource: 'free_tier_entitlement',
        resourceId: hash,
        metadata: { cleared: result.count },
      }),
      'audit.clear_entitlement',
      { logger: this.logger },
    );

    return { cleared: result.count };
  }

  /**
   * Surface abuse signals for the admin dashboard: identities that have deleted &
   * re-registered repeatedly, IPs farming many signups, and recently rejected
   * referrals. Read-only — turns reactive bans into proactive detection.
   */
  async getAbuseSignals() {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [repeatDeleters, topSignupIps, rejectedReferrals] = await Promise.all(
      [
        this.prisma.freeTierEntitlement.findMany({
          where: { deleteCount: { gte: 2 } },
          orderBy: { deleteCount: 'desc' },
          take: 50,
          select: {
            emailHash: true,
            deleteCount: true,
            lastDeletedAt: true,
            clearedAt: true,
          },
        }),
        this.prisma.signupAttempt.groupBy({
          by: ['ipHash'],
          where: { succeeded: true, createdAt: { gte: since } },
          _count: { ipHash: true },
          orderBy: { _count: { ipHash: 'desc' } },
          having: { ipHash: { _count: { gte: 3 } } },
          take: 50,
        }),
        this.prisma.referralReward.count({
          where: { status: 'REJECTED', createdAt: { gte: since } },
        }),
      ],
    );

    return {
      repeatDeleters,
      topSignupIps: topSignupIps.map((r) => ({
        ipHash: r.ipHash,
        signups: r._count.ipHash,
      })),
      rejectedReferralsLast7d: rejectedReferrals,
    };
  }
}
