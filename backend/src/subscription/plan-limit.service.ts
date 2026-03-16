import { Injectable, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionStatus, SessionMode } from '@prisma/client';
import { getPlanBySlug, PLANS, PlanConfig } from './plans.config';

type BooleanLimit =
  | 'learnTopics'
  | 'iacExport'
  | 'cicdIntegration'
  | 'sharedWorkspace'
  | 'adrLog'
  | 'priorityAi'
  | 'generateTopics'
  | 'careerPaths';

type NumericLimit = 'designs' | 'analyses' | 'interviewsPerMonth' | 'mockInterviewsPerMonth';

const FREE_PLAN = PLANS.find((p) => p.slug === 'free')!;

const FEATURE_LABELS: Record<BooleanLimit, string> = {
  learnTopics: 'Full learning curriculum',
  iacExport: 'IaC export',
  cicdIntegration: 'CI/CD integration',
  sharedWorkspace: 'Shared design workspace',
  adrLog: 'Architecture Decision Log',
  priorityAi: 'Priority AI',
  generateTopics: 'AI topic generation',
  careerPaths: 'Career path creation',
};

const LIMIT_LABELS: Record<NumericLimit, string> = {
  designs: 'design sessions',
  analyses: 'architecture analyses',
  interviewsPerMonth: 'interview sessions',
  mockInterviewsPerMonth: 'mock interview sessions',
};

@Injectable()
export class PlanLimitService {
  private readonly logger = new Logger(PlanLimitService.name);

  constructor(private prisma: PrismaService) {}

  async getUserPlan(userId: string): Promise<PlanConfig> {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
      select: { planSlug: true, status: true },
    });

    if (subscription?.status === SubscriptionStatus.ACTIVE) {
      const plan = getPlanBySlug(subscription.planSlug);
      if (plan) return plan;
      // planSlug not in PLANS (e.g. 'enterprise') — fall through to enterprise check
    }

    // Check if user belongs to a team with an active enterprise account
    const hasEnterprise = await this.isEnterpriseUser(userId);
    if (hasEnterprise) {
      // Enterprise users get Team-level features
      return getPlanBySlug('team') ?? FREE_PLAN;
    }

    // If subscription was active but slug unrecognized and not enterprise, still treat as free
    return FREE_PLAN;
  }

  /**
   * Check if a user belongs to any team with an active enterprise account.
   */
  private async isEnterpriseUser(userId: string): Promise<boolean> {
    const membership = await this.prisma.teamMember.findFirst({
      where: {
        userId,
        team: {
          enterprise: {
            status: 'active',
          },
        },
      },
      select: { id: true },
    });

    return !!membership;
  }

  async checkFeatureAccess(userId: string, feature: BooleanLimit): Promise<void> {
    const plan = await this.getUserPlan(userId);
    const hasAccess = plan.limits[feature];

    if (!hasAccess) {
      const label = FEATURE_LABELS[feature];
      throw new ForbiddenException(
        `${label} requires a higher plan. Please upgrade to access this feature.`,
      );
    }
  }

  async checkUsageLimit(userId: string, feature: NumericLimit): Promise<void> {
    const plan = await this.getUserPlan(userId);
    const limit = plan.limits[feature];

    // -1 means unlimited
    if (limit === -1) return;

    const currentUsage = await this.countCurrentUsage(userId, feature);

    if (currentUsage >= limit) {
      const label = LIMIT_LABELS[feature];
      if (limit === 0) {
        throw new ForbiddenException(
          `${label} are not available on your current plan. Please upgrade to access this feature.`,
        );
      }
      throw new ForbiddenException(
        `You've reached the limit of ${limit} ${label} on your current plan. Please upgrade for more.`,
      );
    }
  }

  async checkTeamSeatLimit(teamId: string, ownerId: string): Promise<void> {
    // Check enterprise account first — enterprise teams bypass personal plan limits
    const enterprise = await this.prisma.enterpriseAccount.findUnique({
      where: { teamId },
      select: { maxSeats: true, status: true },
    });

    let seatLimit: number;

    if (enterprise?.status === 'active') {
      seatLimit = enterprise.maxSeats;
    } else {
      const plan = await this.getUserPlan(ownerId);
      const planSeatLimit = plan.limits.teamSeats;

      if (planSeatLimit === 0) {
        throw new ForbiddenException(
          'Team features require a Team plan. Please upgrade to access this feature.',
        );
      }

      seatLimit = planSeatLimit;
    }

    const currentMembers = await this.prisma.teamMember.count({
      where: { teamId },
    });

    if (currentMembers >= seatLimit) {
      throw new ForbiddenException(
        `This team has reached the maximum of ${seatLimit} seats. Contact your administrator to add more seats.`,
      );
    }
  }

  async checkRepoLimit(userId: string): Promise<void> {
    const plan = await this.getUserPlan(userId);
    if (!plan.limits.cicdIntegration) {
      throw new ForbiddenException(
        'CI/CD integration requires Pro+ or Team plan. Please upgrade to access this feature.',
      );
    }
    // Team plan = unlimited repos; Pro+ (teamSeats === 0) = max 1 repo
    if (plan.limits.teamSeats === 0) {
      const repoCount = await this.prisma.repository.count({
        where: { userId, isActive: true },
      });
      if (repoCount >= 1) {
        throw new ForbiddenException(
          'Pro+ plan allows 1 connected repository. Upgrade to Team for unlimited.',
        );
      }
    }
  }

  private async countCurrentUsage(userId: string, feature: NumericLimit): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    switch (feature) {
      case 'designs':
        return this.prisma.designSession.count({
          where: {
            userId,
            mode: SessionMode.DESIGN,
            createdAt: { gte: startOfMonth },
          },
        });

      case 'analyses':
        return this.prisma.designSession.count({
          where: {
            userId,
            mode: SessionMode.ANALYZE,
            createdAt: { gte: startOfMonth },
          },
        });

      case 'interviewsPerMonth':
        return this.prisma.designSession.count({
          where: {
            userId,
            mode: SessionMode.INTERVIEW,
            createdAt: { gte: startOfMonth },
          },
        });

      case 'mockInterviewsPerMonth':
        return this.prisma.mockInterview.count({
          where: {
            userId,
            createdAt: { gte: startOfMonth },
          },
        });

      default:
        return 0;
    }
  }
}
