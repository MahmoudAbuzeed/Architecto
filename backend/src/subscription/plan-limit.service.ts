import { Injectable, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { SubscriptionStatus, SessionMode } from '@prisma/client';
import { getPlanBySlug, PLANS, PlanConfig } from './plans.config';
import { PlanCapabilityService } from './plan-capability.service';
import { CapabilityKey } from './capabilities.config';

// How many design generations a free user gets in total ("taste once"). Counts
// DesignVersion rows, so re-generating in the same session also consumes it.
const FREE_DESIGN_GENERATION_LIMIT = Number(process.env.FREE_DESIGN_LIMIT ?? 1);

// How many AI-generated career paths a free user gets in total ("taste once").
// Counts saved CareerPath rows (isAIGenerated), the produced artifact — mirrors
// the design free-taste model.
const FREE_CAREER_PATH_LIMIT = Number(process.env.FREE_CAREER_PATH_LIMIT ?? 1);

// How many regular interview-prep sessions a free user gets in total ("taste
// once"). Counts INTERVIEW-mode DesignSession rows only — independent of the
// mock-interview allowance below, so a free user gets one of EACH.
const FREE_INTERVIEW_PREP_LIMIT = Number(
  process.env.FREE_INTERVIEW_PREP_LIMIT ?? 1,
);

// How many mock interviews a free user gets in total ("taste once"). Counts
// MockInterview rows only — independent of the interview-prep allowance above.
const FREE_MOCK_INTERVIEW_LIMIT = Number(
  process.env.FREE_MOCK_INTERVIEW_LIMIT ?? 1,
);

type BooleanLimit =
  | 'learnTopics'
  | 'iacExport'
  | 'cicdIntegration'
  | 'sharedWorkspace'
  | 'adrLog'
  | 'priorityAi'
  | 'generateTopics'
  | 'careerPaths'
  | 'companyPrep'
  | 'candidateScreening'
  | 'voiceListen';

type NumericLimit = 'designs' | 'interviewsPerMonth' | 'mockInterviewsPerMonth';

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
  companyPrep: 'Company-specific interview prep',
  candidateScreening: 'AI candidate screening',
  voiceListen: 'Voice (AI reads aloud)',
};

const LIMIT_LABELS: Record<NumericLimit, string> = {
  designs: 'design sessions',
  interviewsPerMonth: 'interview sessions',
  mockInterviewsPerMonth: 'mock interview sessions',
};

@Injectable()
export class PlanLimitService {
  private readonly logger = new Logger(PlanLimitService.name);

  constructor(
    private prisma: PrismaService,
    private capabilities: PlanCapabilityService,
  ) {}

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
   * Which Learn AI model tier a plan maps to. Single source of truth shared by
   * the cache-context key (learn.service) and the model selection (chat.service)
   * so the two can never drift:
   *  - 'light'    → free plans → Haiku (cheaper, validated as acceptable quality)
   *  - 'standard' → any paid plan → Sonnet (the full-power tutor)
   * (A future 'premium' → Opus for Pro+/Deep-Dive slots in here.)
   */
  getLearnModelTierForPlan(plan: PlanConfig): 'light' | 'standard' {
    return plan.price === 0 ? 'light' : 'standard';
  }

  async getLearnModelTier(userId: string): Promise<'light' | 'standard'> {
    const plan = await this.getUserPlan(userId);
    return this.getLearnModelTierForPlan(plan);
  }

  /**
   * Freemium "taste once, then lock": a free user gets a fixed number of design
   * GENERATIONS ever (default 1). We count DesignVersion rows — one is written
   * per produced design (parseAndSaveDesign) — rather than sessions, so the cap
   * can't be bypassed by re-generating inside the same session or by spinning up
   * many never-"completed" sessions. Returns true once the allowance is spent,
   * which is the signal to lock further generation behind an upgrade.
   */
  async hasUsedFreeDesign(userId: string): Promise<boolean> {
    const generations = await this.prisma.designVersion.count({
      where: { design: { session: { userId } } },
    });
    return generations >= FREE_DESIGN_GENERATION_LIMIT;
  }

  /**
   * Whether the user just spent their LAST free design generation — i.e. a
   * free-tier user whose total generation count now exactly equals the free
   * allowance. This is the "post-taste" conversion moment: call it right after a
   * successful design save to decide whether to surface the value-reveal upsell.
   * Returns false for paid tiers (never gated) and for any later generation.
   */
  async didJustUseFreeDesign(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return false;

    const generations = await this.prisma.designVersion.count({
      where: { design: { session: { userId } } },
    });
    return generations === FREE_DESIGN_GENERATION_LIMIT;
  }

  /**
   * Whether the Design tool is locked for this user RIGHT NOW: true for a
   * FREE-tier user who has already either (a) created their one Design session
   * or (b) spent their one design generation — whichever comes first. Locking on
   * session count (not just generations) is what stops a free user from spinning
   * up many Design sessions before generating; the dashboard "New Design" button
   * and chat.service.createSession both gate on this. Paid/enterprise tiers
   * (price > 0, resolved via getUserPlan incl. team-enterprise) are never locked.
   */
  async isFreeDesignLocked(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return false;

    const [sessions, generations] = await Promise.all([
      this.prisma.designSession.count({
        where: { userId, mode: SessionMode.DESIGN },
      }),
      this.prisma.designVersion.count({
        where: { design: { session: { userId } } },
      }),
    ]);

    return (
      sessions >= FREE_DESIGN_GENERATION_LIMIT ||
      generations >= FREE_DESIGN_GENERATION_LIMIT
    );
  }

  /**
   * Freemium "taste once" for AI career paths: a free user gets a fixed number
   * of AI-GENERATED career paths ever (default 1). Counts saved CareerPath rows
   * flagged isAIGenerated — the produced artifact — so the cap survives across
   * sessions. Returns true once the allowance is spent.
   */
  async hasUsedFreeCareerPath(userId: string): Promise<boolean> {
    const generated = await this.prisma.careerPath.count({
      where: { createdById: userId, isAIGenerated: true },
    });
    return generated >= FREE_CAREER_PATH_LIMIT;
  }

  /**
   * Whether the AI career-path generator is locked for this user RIGHT NOW:
   * true for a FREE-tier user who has already spent their free AI career path.
   * Paid/enterprise tiers (price > 0) are never locked. Mirrors
   * isFreeDesignLocked; used by the profile flag and the in-page upsell gate.
   */
  async isFreeCareerPathLocked(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return false;
    return this.hasUsedFreeCareerPath(userId);
  }

  /**
   * Freemium "taste once" for regular interview PREP: a free user gets a fixed
   * number of INTERVIEW-mode sessions ever (default 1). Counts DesignSession
   * rows with mode=INTERVIEW only — independent of the mock-interview allowance,
   * so a free user gets one of each. Returns true once spent.
   */
  async hasUsedFreeInterviewPrep(userId: string): Promise<boolean> {
    const interviews = await this.prisma.designSession.count({
      where: { userId, mode: SessionMode.INTERVIEW },
    });
    return interviews >= FREE_INTERVIEW_PREP_LIMIT;
  }

  /**
   * Whether interview PREP is locked for this user RIGHT NOW: true for a
   * FREE-tier user who has spent their one free interview prep. Paid tiers
   * (price > 0) get unlimited and are never locked. Mirrors isFreeDesignLocked.
   */
  async isFreeInterviewPrepLocked(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return false;
    return this.hasUsedFreeInterviewPrep(userId);
  }

  /**
   * Freemium "taste once" for MOCK interviews: a free user gets a fixed number
   * of mock interviews ever (default 1). Counts MockInterview rows only —
   * independent of the interview-prep allowance, so a free user gets one of
   * each. Returns true once spent.
   */
  async hasUsedFreeMockInterview(userId: string): Promise<boolean> {
    const mocks = await this.prisma.mockInterview.count({ where: { userId } });
    return mocks >= FREE_MOCK_INTERVIEW_LIMIT;
  }

  /**
   * Whether MOCK interviews are locked for this user RIGHT NOW: true for a
   * FREE-tier user who has spent their one free mock interview. Paid tiers
   * (price > 0) get unlimited and are never locked. Mirrors isFreeDesignLocked.
   */
  async isFreeMockInterviewLocked(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return false;
    return this.hasUsedFreeMockInterview(userId);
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

  async checkFeatureAccess(
    userId: string,
    feature: BooleanLimit,
  ): Promise<void> {
    const plan = await this.getUserPlan(userId);
    const hasAccess = this.capabilities.isGranted(
      plan.slug,
      feature as CapabilityKey,
    );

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
      // UpgradeRequiredException (a ForbiddenException subclass) carries the
      // UPGRADE_REQUIRED code so the client shows the upgrade prompt rather than
      // a generic error — hitting a usage cap is a conversion moment.
      if (limit === 0) {
        throw new UpgradeRequiredException(
          `${label} are not available on your current plan. Please upgrade to access this feature.`,
        );
      }
      throw new UpgradeRequiredException(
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
    if (!this.capabilities.isGranted(plan.slug, 'cicdIntegration')) {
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

  private async countCurrentUsage(
    userId: string,
    feature: NumericLimit,
  ): Promise<number> {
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
