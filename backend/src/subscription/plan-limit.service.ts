import { Injectable, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { SubscriptionStatus, SessionMode, Prisma } from '@prisma/client';
import { getPlanBySlug, PLANS, PlanConfig } from './plans.config';
import { PlanCapabilityService } from './plan-capability.service';
import { CapabilityKey } from './capabilities.config';
import { emailHash } from '../common/utils/hash';

type TombstoneFlags = {
  freeDesignUsed: boolean;
  freeCareerUsed: boolean;
  freeInterviewUsed: boolean;
  freeMockUsed: boolean;
  freeTopicUsed: boolean;
};

const NO_TOMBSTONE: TombstoneFlags = {
  freeDesignUsed: false,
  freeCareerUsed: false,
  freeInterviewUsed: false,
  freeMockUsed: false,
  freeTopicUsed: false,
};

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

// How many AI-generated learning topics a free user gets in total ("taste
// once"). Counts GeneratedTopic rows owned by the user (createdById) — the
// produced artifact — mirroring the career-path free-taste model. The one free
// generation is creditless (see learn.service generatePersonalTopic).
const FREE_TOPIC_GENERATION_LIMIT = Number(process.env.FREE_TOPIC_LIMIT ?? 1);

// Per-DAY cap on billed AI turns a free user can extract from a creditless chat
// session (LEARN / INTERVIEW / DESIGN). CRITICAL: the free-taste and daily-lesson
// gates only cap SESSION CREATION — once a free user opens their one allowed
// session, nothing stopped them looping unlimited creditless AI turns inside it
// (each turn is a full Claude call). These caps bound that per mode. Counted as
// ASSISTANT messages (i.e. billed outputs) produced today across the user's
// sessions of that mode, so it can't be reset by opening a new session and it
// covers both the /messages and /stream (re-stream) paths. Subscribers are never
// capped. Set a mode's env to <= 0 to disable its cap. Generous defaults: they
// exist to stop scripted abuse, not to pinch honest heavy use.
const FREE_CHAT_TURN_DAILY_LIMITS: Partial<Record<SessionMode, number>> = {
  [SessionMode.LEARN]: Number(process.env.FREE_LEARN_DAILY_TURN_LIMIT ?? 50),
  [SessionMode.INTERVIEW]: Number(
    process.env.FREE_INTERVIEW_DAILY_TURN_LIMIT ?? 40,
  ),
  [SessionMode.DESIGN]: Number(process.env.FREE_DESIGN_DAILY_TURN_LIMIT ?? 30),
};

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

type NumericLimit =
  | 'designs'
  | 'interviewsPerMonth'
  | 'mockInterviewsPerMonth'
  | 'premiumGenerationsPerMonth';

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
  premiumGenerationsPerMonth: 'premium (Opus) design generations',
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
      select: { planSlug: true, status: true, currentPeriodEnd: true },
    });

    if (subscription && this.subscriptionEntitlesPaidPlan(subscription)) {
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
   * Whether a subscription row currently entitles its paid plan. Mirrors
   * {@link SubscriptionService.hasPaidAccess}: ACTIVE always counts; CANCELLED /
   * PAST_DUE count while still inside the paid period — cancelling only stops
   * auto-renew, access runs to `currentPeriodEnd`, after which the cron flips the
   * row to EXPIRED. Without this grace window a user who cancels auto-renew is
   * instantly dropped to the free plan mid-period (wrong model tier + limits, and
   * every "upgrade to Pro" banner reappears despite them still paying).
   *
   * Note (vs. hasPaidAccess): we intentionally do NOT exclude `referral-`/
   * `daypass-` timeboxed grants here — those ARE the user's current paid
   * entitlement (they carry status ACTIVE), so they resolve via the ACTIVE branch.
   */
  private subscriptionEntitlesPaidPlan(sub: {
    status: SubscriptionStatus;
    currentPeriodEnd: Date | null;
  }): boolean {
    if (sub.status === SubscriptionStatus.ACTIVE) return true;
    const inGrace =
      sub.status === SubscriptionStatus.CANCELLED ||
      sub.status === SubscriptionStatus.PAST_DUE;
    return inGrace && !!sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() > Date.now();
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
   * Which model tier a DESIGN turn should run on — the single source of truth for
   * design model selection (chat.service). Distinct from the Learn tier because
   * only Design gets the Opus premium path:
   *  - 'light'    → free plan, OR a degraded subscriber (over fair use) → Haiku
   *  - 'premium'  → priorityAi capability granted AND under the monthly premium
   *                 (Opus) generation cap → Opus (top-tier)
   *  - 'standard' → any other paid case, incl. premium plans over their cap → Sonnet
   * Over-cap NEVER blocks — it just returns 'standard' (Sonnet fallback).
   */
  async getDesignModelTier(
    userId: string,
  ): Promise<'light' | 'standard' | 'premium'> {
    const plan = await this.getUserPlan(userId);
    if (plan.price === 0) return 'light';
    if (await this.isDegraded(userId)) return 'light';
    const premiumEligible = this.capabilities.isGranted(
      plan.slug,
      'priorityAi' as CapabilityKey,
    );
    if (
      premiumEligible &&
      (await this.hasPremiumGenerationsRemaining(userId))
    ) {
      return 'premium';
    }
    return 'standard';
  }

  /**
   * Whether the user still has monthly top-tier (Opus) design generations left.
   * limit -1 = unlimited, 0 = none. Counts saved designs (DesignVersion rows)
   * this month — the human-unit "generation". Never throws; over-cap just means
   * "route to Sonnet".
   */
  async hasPremiumGenerationsRemaining(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    const limit = plan.limits.premiumGenerationsPerMonth;
    if (limit === -1) return true;
    if (limit === 0) return false;
    const used = await this.countCurrentUsage(
      userId,
      'premiumGenerationsPerMonth',
    );
    return used < limit;
  }

  /**
   * A PAID (active-subscription) user who has burned their invisible monthly
   * fair-use ceiling (credits <= 0). Such a user is never hard-blocked — they are
   * degraded to the cheapest model (Haiku) and keep being served until the ceiling
   * resets on renewal. Free users are never "degraded" (they're creditless by
   * design). Reads User.credits directly to avoid a CreditsService DI cycle.
   */
  async isDegraded(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price === 0) return false;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });
    return (user?.credits ?? 0) <= 0;
  }

  /**
   * Durable free-tier flags for this user's identity, read from the
   * FreeTierEntitlement tombstone (keyed by a peppered hash of the normalized
   * email). This is what makes "delete account → re-register → fresh free tier"
   * impossible: a new account whose email matches a tombstone is already locked
   * on whatever it previously spent. A tombstone with `clearedAt` set (admin
   * escape hatch) is ignored. Safe to OR into the free-taste checks because those
   * only gate free-plan users; paid paths short-circuit before consulting it.
   */
  async getTombstoneFlags(userId: string): Promise<TombstoneFlags> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    if (!user) return NO_TOMBSTONE;

    const tombstone = await this.prisma.freeTierEntitlement.findUnique({
      where: { emailHash: emailHash(user.email) },
    });
    if (!tombstone || tombstone.clearedAt) return NO_TOMBSTONE;

    return {
      freeDesignUsed: tombstone.freeDesignUsed,
      freeCareerUsed: tombstone.freeCareerUsed,
      freeInterviewUsed: tombstone.freeInterviewUsed,
      freeMockUsed: tombstone.freeMockUsed,
      freeTopicUsed: tombstone.freeTopicUsed,
    };
  }

  /**
   * Race-safe first-taste claim. Writes a unique per-(user, feature) marker so
   * that N concurrent first-time requests can't each slip past the count-based
   * gate before any artifact commits (the count-then-act TOCTOU window). Throws
   * UpgradeRequiredException if the taste was already claimed. Call this only
   * AFTER the isFree*Locked / hasUsedFree* gate passes — i.e. on the genuine
   * first taste for a free user; subsequent attempts are stopped by the count.
   */
  async claimFreeTaste(
    userId: string,
    feature: 'design' | 'career' | 'interview' | 'mock' | 'topic',
  ): Promise<void> {
    // Paid tiers have no free-taste cap — never claim (a 2nd design would else
    // hit the unique marker and wrongly lock them).
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return;
    try {
      await this.prisma.freeTasteClaim.create({ data: { userId, feature } });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new UpgradeRequiredException(
          'This free feature is already in use on your account. Upgrade to Pro to continue.',
        );
      }
      throw e;
    }
  }

  /**
   * Refund of claimFreeTaste for a generation that failed to produce its
   * artifact (AI outage, unparseable output, or the model rejecting the
   * request): deletes the unique marker so the free user can retry their
   * single taste. Call ONLY when no artifact row was written — the artifact
   * counts in hasUsedFree* are the real gate; the marker only closes the
   * concurrent first-claim race. Idempotent (deleteMany).
   */
  async releaseFreeTaste(
    userId: string,
    feature: 'design' | 'career' | 'interview' | 'mock' | 'topic',
  ): Promise<void> {
    await this.prisma.freeTasteClaim.deleteMany({
      where: { userId, feature },
    });
  }

  /**
   * Plan-agnostic, artifact-only view of which free tastes an account has spent.
   * Unlike hasUsedFree*, this does NOT consult the tombstone (avoids circularity)
   * and does NOT early-return for paid users — it's the raw truth captured at
   * deletion time and OR-merged into the durable FreeTierEntitlement so the
   * allowance survives "delete → re-register". Design mirrors isFreeDesignLocked
   * (session OR generation) so a session-only taste is also recorded.
   */
  async getRawFreeUsage(userId: string): Promise<TombstoneFlags> {
    const [designSessions, designVersions, career, interview, mock, topic] =
      await Promise.all([
        this.prisma.designSession.count({
          where: { userId, mode: SessionMode.DESIGN },
        }),
        this.prisma.designVersion.count({
          where: { design: { session: { userId } } },
        }),
        this.prisma.careerPath.count({
          where: { createdById: userId, isAIGenerated: true },
        }),
        this.prisma.designSession.count({
          where: { userId, mode: SessionMode.INTERVIEW },
        }),
        this.prisma.mockInterview.count({ where: { userId } }),
        this.prisma.generatedTopic.count({ where: { createdById: userId } }),
      ]);

    return {
      freeDesignUsed:
        designSessions >= FREE_DESIGN_GENERATION_LIMIT ||
        designVersions >= FREE_DESIGN_GENERATION_LIMIT,
      freeCareerUsed: career >= FREE_CAREER_PATH_LIMIT,
      freeInterviewUsed: interview >= FREE_INTERVIEW_PREP_LIMIT,
      freeMockUsed: mock >= FREE_MOCK_INTERVIEW_LIMIT,
      freeTopicUsed: topic >= FREE_TOPIC_GENERATION_LIMIT,
    };
  }

  /**
   * Freemium "taste once, then lock": a free user gets a fixed number of design
   * GENERATIONS ever (default 1). We count DesignVersion rows — one is written
   * per produced design (parseAndSaveDesign) — rather than sessions, so the cap
   * can't be bypassed by re-generating inside the same session or by spinning up
   * many never-"completed" sessions. Returns true once the allowance is spent,
   * which is the signal to lock further generation behind an upgrade. Also honors
   * the durable tombstone so the allowance survives account deletion.
   */
  async hasUsedFreeDesign(userId: string): Promise<boolean> {
    const generations = await this.prisma.designVersion.count({
      where: { design: { session: { userId } } },
    });
    if (generations >= FREE_DESIGN_GENERATION_LIMIT) return true;
    return (await this.getTombstoneFlags(userId)).freeDesignUsed;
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

    const [sessions, generations, tombstone] = await Promise.all([
      this.prisma.designSession.count({
        where: { userId, mode: SessionMode.DESIGN },
      }),
      this.prisma.designVersion.count({
        where: { design: { session: { userId } } },
      }),
      this.getTombstoneFlags(userId),
    ]);

    return (
      sessions >= FREE_DESIGN_GENERATION_LIMIT ||
      generations >= FREE_DESIGN_GENERATION_LIMIT ||
      tombstone.freeDesignUsed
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
    if (generated >= FREE_CAREER_PATH_LIMIT) return true;
    return (await this.getTombstoneFlags(userId)).freeCareerUsed;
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
    if (interviews >= FREE_INTERVIEW_PREP_LIMIT) return true;
    return (await this.getTombstoneFlags(userId)).freeInterviewUsed;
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
    if (mocks >= FREE_MOCK_INTERVIEW_LIMIT) return true;
    return (await this.getTombstoneFlags(userId)).freeMockUsed;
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
   * Freemium "taste once" for AI topic generation: a free user gets a fixed
   * number of AI-generated learning topics ever (default 1). Counts GeneratedTopic
   * rows the user owns (createdById) — the produced artifact — so the cap survives
   * across sessions, and OR-s the durable tombstone so it survives account
   * deletion + re-register. Returns true once the allowance is spent.
   */
  async hasUsedFreeTopic(userId: string): Promise<boolean> {
    const generated = await this.prisma.generatedTopic.count({
      where: { createdById: userId },
    });
    if (generated >= FREE_TOPIC_GENERATION_LIMIT) return true;
    return (await this.getTombstoneFlags(userId)).freeTopicUsed;
  }

  /**
   * Whether AI topic generation is locked for this user RIGHT NOW: true for a
   * FREE-tier user who has spent their one free AI-generated topic. Paid/enterprise
   * tiers (price > 0) are never locked. Mirrors isFreeCareerPathLocked; used by the
   * profile flag and the dashboard generate gate.
   */
  async isFreeTopicLocked(userId: string): Promise<boolean> {
    const plan = await this.getUserPlan(userId);
    if (plan.price !== 0) return false;
    return this.hasUsedFreeTopic(userId);
  }

  /**
   * Per-day fair-use cap on billed AI turns inside a creditless free-tier chat
   * session (LEARN / INTERVIEW / DESIGN). The free-taste / daily-lesson gates
   * only cap how many SESSIONS a free user opens; without this, every turn sent
   * into that session is a creditless, unthrottled Claude call with no ceiling.
   * Counts ASSISTANT messages (billed outputs) created today across the user's
   * sessions of `mode`, so it spans the /messages and /stream paths and can't be
   * reset by spinning up new sessions. Throws UpgradeRequiredException past the
   * cap (a conversion moment, not a generic error). Intended to be called ONLY
   * for free users (the caller already resolved the tier) so we skip a redundant
   * plan lookup on the hot per-turn path; a mode with no configured cap (or <= 0)
   * is a no-op.
   */
  async assertFreeChatTurnQuota(
    userId: string,
    mode: SessionMode,
  ): Promise<void> {
    const limit = FREE_CHAT_TURN_DAILY_LIMITS[mode];
    if (!limit || limit <= 0) return;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const turnsToday = await this.prisma.message.count({
      where: {
        role: 'ASSISTANT',
        createdAt: { gte: startOfDay },
        session: { userId, mode },
      },
    });

    if (turnsToday >= limit) {
      throw new UpgradeRequiredException(
        "You've reached today's free usage limit. Upgrade to Pro for unlimited access, or come back tomorrow.",
      );
    }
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

      case 'premiumGenerationsPerMonth':
        // A "premium generation" = a saved design (DesignVersion) this month.
        return this.prisma.designVersion.count({
          where: {
            design: { session: { userId } },
            createdAt: { gte: startOfMonth },
          },
        });

      default:
        return 0;
    }
  }
}
