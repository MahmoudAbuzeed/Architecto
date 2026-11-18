import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import {
  CreditTransactionType,
  SubscriptionStatus,
  BillingCycle,
  PaymentProvider as PaymentProviderEnum,
} from '@prisma/client';
import { PLANS, TOP_UPS, getPlanBySlug, getTopUpBySlug } from './plans.config';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import {
  NormalizedSubscriptionEvent,
  PaymentProviderId,
} from './providers/payment-provider.interface';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import { PlanCapabilityService } from './plan-capability.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { CONVERSION_EVENTS } from '../analytics/conversion-events';

/** Prefixes marking subscriptions we manage internally (not via a processor). */
function isInternallyManaged(providerSubscriptionId: string): boolean {
  return (
    providerSubscriptionId.startsWith('admin-') ||
    providerSubscriptionId.startsWith('manual-') ||
    providerSubscriptionId.startsWith('ent_')
  );
}

/**
 * Prefix for a free-Pro grant earned via the referral program. Unlike the
 * admin-/manual-/ent_ managed subs, a `referral-` grant is time-limited and
 * NON-renewing: the cron expires it back to free when its period ends and never
 * auto-renews or reconciles it against a payment processor. See
 * SubscriptionCronService.expireReferralGrants.
 */
export const REFERRAL_SUB_PREFIX = 'referral-';
export function isReferralSubscription(
  providerSubscriptionId: string,
): boolean {
  return providerSubscriptionId.startsWith(REFERRAL_SUB_PREFIX);
}

/**
 * Prefix for a purchased "day pass" (a top-up). Like a `referral-` grant it is a
 * time-limited, NON-renewing Pro grant not backed by a recurring processor sub:
 * the cron expires it back to free when its window ends. The only difference from
 * a referral grant is provenance (paid vs. earned) — both share the timeboxed
 * lifecycle below and the `bankedProReferralDays` bank.
 */
export const DAYPASS_SUB_PREFIX = 'daypass-';

/**
 * True for any non-renewing, time-boxed Pro grant (referral reward OR purchased
 * day pass). These are expired by the cron and never count as "paid access" for
 * the purposes of stacking/banking further grants.
 */
export function isTimeboxedProGrant(providerSubscriptionId: string): boolean {
  return (
    providerSubscriptionId.startsWith(REFERRAL_SUB_PREFIX) ||
    providerSubscriptionId.startsWith(DAYPASS_SUB_PREFIX)
  );
}

/**
 * True only when `providerSubscriptionId` is a real subscription the payment
 * processor knows about. Managed rows (admin-/manual-/ent_) and time-boxed Pro
 * grants (referral-/daypass-) carry synthetic IDs under a provider enum (usually
 * LEMON_SQUEEZY) — sending those to the processor API returns 404. Gate every
 * processor call (plan change, cancel) on this, not on isInternallyManaged alone.
 */
export function isProcessorBackedSubscription(
  providerSubscriptionId: string,
): boolean {
  return (
    !isInternallyManaged(providerSubscriptionId) &&
    !isTimeboxedProGrant(providerSubscriptionId)
  );
}

/** HTTP status a processor API call failed with (axios-shaped errors), if any. */
function providerErrorStatus(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status;
}

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private creditsService: CreditsService,
    private mailService: MailService,
    private registry: PaymentProviderRegistry,
    private lemonSqueezyService: LemonSqueezyService,
    private capabilities: PlanCapabilityService,
    private analyticsService: AnalyticsService,
  ) {}

  getPlans() {
    return {
      plans: PLANS.map((p) => ({
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        offerPrice: p.offerPrice,
        annualPrice: p.annualPrice,
        credits: p.credits,
        creditsPerSeat: p.creditsPerSeat,
        features: p.features,
        limits: this.capabilities.getEffectiveLimitsFor(p),
        providerPricing: p.providerKeys
          ? Object.fromEntries(
              Object.entries(p.providerKeys).map(([provider, keys]) => [
                provider,
                {
                  currency: keys?.currency ?? 'USD',
                  monthlyAmount: keys?.monthlyAmount,
                  offerMonthlyAmount: keys?.offerMonthlyAmount,
                  annualAmount: keys?.annualAmount,
                },
              ]),
            )
          : undefined,
      })),
      topUps: TOP_UPS.map((t) => ({
        slug: t.slug,
        name: t.name,
        price: t.price,
        days: t.days,
        providerPricing: t.providerKeys
          ? Object.fromEntries(
              Object.entries(t.providerKeys).map(([provider, keys]) => [
                provider,
                { currency: keys?.currency ?? 'USD', amount: keys?.amount },
              ]),
            )
          : undefined,
      })),
    };
  }

  private get frontendUrl(): string {
    return this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );
  }

  private async requireUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async createCheckoutUrl(
    userId: string,
    planSlug: string,
    billing: 'monthly' | 'annual' = 'monthly',
    provider: PaymentProviderId,
  ): Promise<string> {
    const plan = getPlanBySlug(planSlug);
    if (!plan || plan.price === 0) {
      throw new BadRequestException(`Invalid plan: ${planSlug}`);
    }

    const user = await this.requireUser(userId);
    const redirectUrl = `${this.frontendUrl}/subscription/callback`;
    const paymentProvider = this.registry.get(provider);

    // If the user already has a renewing subscription with the SAME provider,
    // treat this as an in-place plan change rather than a new checkout —
    // creating a second checkout would leave the old subscription billing on
    // the next renewal. Cross-provider switches go through a fresh checkout and
    // the old provider's subscription is cancelled when the new one activates
    // (see `onActivated`).
    const existing = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    const willKeepRenewing =
      !!existing &&
      (existing.status === SubscriptionStatus.ACTIVE ||
        existing.status === SubscriptionStatus.PAUSED ||
        existing.status === SubscriptionStatus.PAST_DUE);

    if (
      existing &&
      willKeepRenewing &&
      existing.provider === (provider as PaymentProviderEnum) &&
      existing.providerSubscriptionId &&
      isProcessorBackedSubscription(existing.providerSubscriptionId) &&
      paymentProvider.changePlan
    ) {
      const targetCycle =
        billing === 'annual' ? BillingCycle.ANNUAL : BillingCycle.MONTHLY;
      const samePlan =
        existing.planSlug === planSlug && existing.billingCycle === targetCycle;
      if (samePlan) {
        throw new BadRequestException(
          `You are already subscribed to the ${plan.name} plan (${billing}).`,
        );
      }

      let changed = false;
      try {
        changed = await paymentProvider.changePlan(
          existing.providerSubscriptionId,
          planSlug,
          billing,
        );
      } catch (error: unknown) {
        const status = providerErrorStatus(error);
        if (status !== 404) {
          // The sub exists but the processor refused/failed the change. Do NOT
          // fall through to a fresh checkout — that would start a second
          // concurrent subscription and double-bill on the next renewal.
          this.logger.error(
            `Plan change failed: user=${userId} sub=${existing.providerSubscriptionId} provider=${provider} status=${status ?? 'n/a'}: ${error instanceof Error ? error.message : String(error)}`,
          );
          throw new ServiceUnavailableException(
            'We could not change your plan right now. Please try again in a few minutes.',
          );
        }
        // 404: the processor has no such subscription (stale/foreign ID), so
        // nothing is billing it — a fresh checkout is safe.
        this.logger.warn(
          `Plan change: ${provider} has no subscription ${existing.providerSubscriptionId} (user=${userId}) — falling back to a fresh checkout`,
        );
      }
      if (changed) {
        this.logger.log(
          `Plan change initiated: user=${userId} ${existing.planSlug}/${existing.billingCycle} → ${planSlug}/${targetCycle} (provider=${provider})`,
        );
        return `${redirectUrl}?upgraded=1`;
      }
      // Fall through to a fresh checkout if the in-place change failed.
    }

    const result = await paymentProvider.createSubscriptionCheckout({
      userId,
      email: user.email,
      name: user.name ?? user.email,
      planSlug,
      billing,
      redirectUrl,
    });
    // Conversion funnel: intent-to-pay captured the moment a fresh checkout is
    // created (in-place plan changes above are switches, not new conversions).
    await this.analyticsService.track(
      userId,
      CONVERSION_EVENTS.CHECKOUT_STARTED,
      { planSlug, billing, provider },
    );
    return result.url;
  }

  async createTopUpCheckout(
    userId: string,
    topUpSlug: string,
    provider: PaymentProviderId,
  ): Promise<string> {
    const topUp = getTopUpBySlug(topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${topUpSlug}`);
    }
    const user = await this.requireUser(userId);
    const redirectUrl = `${this.frontendUrl}/subscription/callback?topup=1`;
    const result = await this.registry.get(provider).createTopUpCheckout({
      userId,
      email: user.email,
      name: user.name ?? user.email,
      topUpSlug,
      redirectUrl,
    });
    return result.url;
  }

  async getSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      return null;
    }

    const plan = getPlanBySlug(subscription.planSlug);
    const provider = this.registry.get(
      subscription.provider as PaymentProviderId,
    );
    return {
      ...subscription,
      supportsPortal: provider.supportsPortal,
      supportsAutoRenew: provider.supportsAutoRenew,
      plan: plan
        ? {
            slug: plan.slug,
            name: plan.name,
            price: plan.price,
            credits: plan.credits,
            features: plan.features,
          }
        : null,
    };
  }

  async getInvoicePortalUrl(userId: string): Promise<{ url: string } | null> {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    if (!subscription || !subscription.providerCustomerId) return null;
    const provider = this.registry.get(
      subscription.provider as PaymentProviderId,
    );
    if (!provider.supportsPortal || !provider.getInvoicePortalUrl) return null;
    const url = await provider.getInvoicePortalUrl(
      subscription.providerCustomerId,
    );
    return url ? { url } : null;
  }

  async cancelSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new NotFoundException('No subscription found');
    }

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new ForbiddenException('Subscription is not active');
    }

    if (isProcessorBackedSubscription(subscription.providerSubscriptionId)) {
      await this.registry
        .get(subscription.provider as PaymentProviderId)
        .cancelSubscription(subscription.providerSubscriptionId);
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    const plan = getPlanBySlug(subscription.planSlug);
    const cancelUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (cancelUser && plan) {
      runInBackground(
        this.mailService.sendCancellationConfirmEmail(
          cancelUser.email,
          cancelUser.name,
          plan.name,
          subscription.currentPeriodEnd,
        ),
        'mail.sendCancellationConfirmEmail',
        { logger: this.logger },
      );
    }

    return {
      message:
        'Subscription cancelled. You will retain access until the end of the current billing period.',
    };
  }

  // ─── Provider-neutral Webhook Handling ────────────────────────────────────

  /**
   * Back-compat alias: the legacy LS webhook route parses via the LS provider
   * and dispatches through the normalized handler.
   */
  async handleLemonSqueezyWebhook(event: {
    eventName: string;
    data: unknown;
    meta: unknown;
  }): Promise<void> {
    const normalized = this.lemonSqueezyService.parseWebhookEvent({
      data: event.data,
      meta: event.meta,
    });
    await this.handleProviderWebhook(normalized);
  }

  async handleProviderWebhook(
    event: NormalizedSubscriptionEvent,
  ): Promise<void> {
    this.logger.log(`Provider webhook: ${event.provider} → ${event.type}`);
    switch (event.type) {
      case 'subscription_activated':
        await this.onActivated(event);
        break;
      case 'subscription_renewed':
        await this.onRenewed(event);
        break;
      case 'subscription_payment_failed':
        await this.onPaymentFailed(event);
        break;
      case 'subscription_updated':
        await this.onUpdated(event);
        break;
      case 'subscription_cancelled':
        await this.onCancelledOrExpired(event, SubscriptionStatus.CANCELLED);
        break;
      case 'subscription_expired':
        await this.onCancelledOrExpired(event, SubscriptionStatus.EXPIRED);
        break;
      case 'topup_paid':
        await this.onTopUp(event);
        break;
      default:
        this.logger.log(`Unhandled normalized event: ${event.type}`);
    }
  }

  private async onActivated(event: NormalizedSubscriptionEvent): Promise<void> {
    const { userId, planSlug, billing, provider } = event;
    if (!userId) {
      this.logger.error(`${provider} activated: no userId in event`);
      return;
    }
    const plan = planSlug ? getPlanBySlug(planSlug) : undefined;
    if (!plan) {
      this.logger.error(`${provider} activated: unknown plan "${planSlug}"`);
      return;
    }

    const providerSubscriptionId = event.providerSubscriptionId ?? '';
    const status =
      event.status === 'active'
        ? SubscriptionStatus.ACTIVE
        : SubscriptionStatus.PAUSED;
    const periodStart = new Date();
    const periodEnd =
      event.currentPeriodEnd ?? this.calcPeriodEnd(billing ?? 'monthly');
    const userCredits = plan.creditsPerSeat ?? plan.credits;
    const providerEnum = provider as PaymentProviderEnum;

    // If the user already has a renewing subscription that this event replaces
    // — including a switch FROM a different provider — cancel the old one so it
    // doesn't keep billing.
    const previous = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    const replacesExisting =
      !!previous &&
      !!previous.providerSubscriptionId &&
      !(
        previous.provider === providerEnum &&
        previous.providerSubscriptionId === providerSubscriptionId
      ) &&
      (previous.status === SubscriptionStatus.ACTIVE ||
        previous.status === SubscriptionStatus.PAUSED ||
        previous.status === SubscriptionStatus.PAST_DUE);

    if (replacesExisting && previous) {
      const oldId = previous.providerSubscriptionId;
      if (isProcessorBackedSubscription(oldId)) {
        const cancelled = await this.registry
          .get(previous.provider as PaymentProviderId)
          .cancelSubscription(oldId);
        this.logger.log(
          `onActivated: cancelled previous ${previous.provider} sub ${oldId} for user=${userId} (replaced by ${provider}:${providerSubscriptionId}, cancelled=${cancelled})`,
        );
      }
    }

    const data = {
      planSlug: plan.slug,
      status,
      provider: providerEnum,
      providerSubscriptionId,
      providerCustomerId: event.providerCustomerId ?? '',
      providerOrderId: event.providerOrderId ?? null,
      billingCycle:
        billing === 'annual' ? BillingCycle.ANNUAL : BillingCycle.MONTHLY,
      creditsPerPeriod: userCredits,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      lastCreditResetAt: periodStart,
      cancelledAt: null,
    };

    await this.prisma.subscription.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });

    if (status === SubscriptionStatus.ACTIVE) {
      await this.creditsService.addCredits(
        userId,
        userCredits,
        CreditTransactionType.SUBSCRIPTION_GRANT,
        replacesExisting
          ? `Plan changed to ${plan.name}`
          : `Subscribed to ${plan.name} plan`,
      );
      this.logger.log(
        `Subscription activated: user=${userId} provider=${provider} plan=${plan.slug} credits=${userCredits} replace=${replacesExisting}`,
      );
      // Conversion funnel: the bottom of the funnel — a paid conversion.
      await this.analyticsService.track(
        userId,
        CONVERSION_EVENTS.SUBSCRIPTION_ACTIVATED,
        { plan: plan.slug, provider, replacesExisting },
      );
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });
      if (user) {
        runInBackground(
          this.mailService.sendSubscriptionActivatedEmail(
            user.email,
            user.name,
            plan.name,
          ),
          'mail.sendSubscriptionActivatedEmail',
          { logger: this.logger },
        );
      }
      // For one-time providers (no recurring invoice), the activation IS the
      // initial payment — notify admins here. Recurring providers defer the
      // "new paying customer" alert to the initial `subscription_renewed`.
      if (!this.registry.get(provider).supportsAutoRenew) {
        const adminUser = user;
        if (adminUser) {
          runInBackground(
            this.mailService.sendAdminNewSubscriptionEmail(
              { name: adminUser.name, email: adminUser.email },
              plan.name,
              userCredits,
            ),
            'mail.sendAdminNewSubscriptionEmail',
            { logger: this.logger },
          );
        }
      }
    }
  }

  private async onRenewed(event: NormalizedSubscriptionEvent): Promise<void> {
    const subscription = await this.findSub(event);
    if (!subscription) {
      this.logger.warn(
        `${event.provider} renewed: no subscription for ${event.providerSubscriptionId}`,
      );
      return;
    }

    const billing = subscription.billingCycle;
    const newStart = new Date();
    const newEnd =
      event.currentPeriodEnd ??
      this.calcPeriodEnd(
        billing === BillingCycle.ANNUAL ? 'annual' : 'monthly',
      );

    await this.creditsService.resetCredits(
      subscription.userId,
      subscription.creditsPerPeriod,
    );

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: newStart,
        currentPeriodEnd: newEnd,
        lastCreditResetAt: newStart,
      },
    });

    const plan = getPlanBySlug(subscription.planSlug);
    const recipient = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    if (recipient && plan) {
      if (event.isInitialPayment) {
        runInBackground(
          this.mailService.sendAdminNewSubscriptionEmail(
            { name: recipient.name, email: recipient.email },
            plan.name,
            subscription.creditsPerPeriod,
          ),
          'mail.sendAdminNewSubscriptionEmail',
          { logger: this.logger },
        );
      } else {
        runInBackground(
          this.mailService.sendSubscriptionRenewedEmail(
            recipient.email,
            recipient.name,
            plan.name,
          ),
          'mail.sendSubscriptionRenewedEmail',
          { logger: this.logger },
        );
      }
    }

    this.logger.log(
      `Subscription renewed: user=${subscription.userId} provider=${event.provider} initial=${!!event.isInitialPayment} credits=${subscription.creditsPerPeriod} reset`,
    );
  }

  private async onPaymentFailed(
    event: NormalizedSubscriptionEvent,
  ): Promise<void> {
    const subscription = await this.findSub(event);
    if (!subscription) {
      this.logger.warn(
        `${event.provider} payment_failed: no subscription for ${event.providerSubscriptionId}`,
      );
      return;
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: SubscriptionStatus.PAST_DUE },
    });

    const plan = getPlanBySlug(subscription.planSlug);
    const failedUser = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    if (failedUser && plan) {
      runInBackground(
        this.mailService.sendPaymentFailedEmail(
          failedUser.email,
          failedUser.name,
          plan.name,
        ),
        'mail.sendPaymentFailedEmail',
        { logger: this.logger },
      );
      runInBackground(
        this.mailService.sendAdminPaymentFailedEmail(
          { name: failedUser.name, email: failedUser.email },
          plan.name,
        ),
        'mail.sendAdminPaymentFailedEmail',
        { logger: this.logger },
      );
    }

    this.logger.warn(
      `Subscription payment failed: user=${subscription.userId} marked PAST_DUE`,
    );
  }

  private async onUpdated(event: NormalizedSubscriptionEvent): Promise<void> {
    const subscription = await this.findSub(event);
    if (!subscription) {
      // Not seen yet — if we have enough info, treat as an activation.
      if (event.userId && event.planSlug) {
        await this.onActivated(event);
      } else {
        this.logger.warn(
          `${event.provider} updated: no subscription for ${event.providerSubscriptionId}`,
        );
      }
      return;
    }

    const newStatus = this.mapStatus(event.status) ?? subscription.status;

    let newPlanSlug = subscription.planSlug;
    let newCreditsPerPeriod = subscription.creditsPerPeriod;
    let newBillingCycle = subscription.billingCycle;

    if (event.planSlug && event.planSlug !== subscription.planSlug) {
      const newPlan = getPlanBySlug(event.planSlug);
      if (newPlan) {
        const newPlanCredits = newPlan.creditsPerSeat ?? newPlan.credits;
        newPlanSlug = newPlan.slug;
        newCreditsPerPeriod = newPlanCredits;
        newBillingCycle =
          event.billing === 'annual'
            ? BillingCycle.ANNUAL
            : BillingCycle.MONTHLY;
        await this.creditsService.addCredits(
          subscription.userId,
          newPlanCredits,
          CreditTransactionType.SUBSCRIPTION_GRANT,
          `Plan changed from ${subscription.planSlug} to ${newPlan.slug}: +${newPlanCredits.toLocaleString()} credits`,
        );
        this.logger.log(
          `Plan changed: user=${subscription.userId} ${subscription.planSlug} → ${newPlan.slug} granted=${newPlanCredits}`,
        );
      }
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: newStatus,
        planSlug: newPlanSlug,
        creditsPerPeriod: newCreditsPerPeriod,
        billingCycle: newBillingCycle,
        currentPeriodEnd:
          event.currentPeriodEnd ?? subscription.currentPeriodEnd,
        cancelledAt:
          newStatus === SubscriptionStatus.CANCELLED
            ? (subscription.cancelledAt ?? new Date())
            : subscription.cancelledAt,
      },
    });

    this.logger.log(
      `Subscription updated: provider=${event.provider} id=${event.providerSubscriptionId} status=${newStatus} plan=${newPlanSlug}`,
    );
  }

  private async onCancelledOrExpired(
    event: NormalizedSubscriptionEvent,
    targetStatus: SubscriptionStatus,
  ): Promise<void> {
    const subscription = await this.findSub(event);
    if (!subscription) {
      this.logger.warn(
        `${event.provider} ${targetStatus}: no subscription for ${event.providerSubscriptionId}`,
      );
      return;
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: targetStatus,
        cancelledAt:
          targetStatus === SubscriptionStatus.CANCELLED
            ? (subscription.cancelledAt ?? new Date())
            : subscription.cancelledAt,
      },
    });

    const plan = getPlanBySlug(subscription.planSlug);
    const recipient = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    if (recipient && plan) {
      runInBackground(
        this.mailService.sendSubscriptionCancelledEmail(
          recipient.email,
          recipient.name ?? recipient.email,
          plan.name,
        ),
        'mail.sendSubscriptionCancelledEmail',
        { logger: this.logger },
      );
    }

    this.logger.log(
      `Subscription ${targetStatus}: user=${subscription.userId} provider=${event.provider}`,
    );
  }

  private async onTopUp(event: NormalizedSubscriptionEvent): Promise<void> {
    const { userId, topUpSlug } = event;
    if (!userId || !topUpSlug) {
      this.logger.error(
        `${event.provider} topup_paid: missing userId or topUpSlug`,
      );
      return;
    }
    const topUp = getTopUpBySlug(topUpSlug);
    if (!topUp) {
      this.logger.error(`topup_paid: unknown top-up slug "${topUpSlug}"`);
      return;
    }

    // A top-up is a "day pass": grant N days of full Pro access (non-renewing),
    // not a credit bundle. Banked if the buyer already has a paid sub.
    const grant = await this.grantPurchasedProDays(userId, topUp.days);

    const topUpUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (topUpUser) {
      runInBackground(
        this.mailService.sendTopUpConfirmEmail(
          topUpUser.email,
          topUpUser.name,
          topUp.days,
          topUp.name,
        ),
        'mail.sendTopUpConfirmEmail',
        { logger: this.logger },
      );
    }

    this.logger.log(
      `Day-pass applied: user=${userId} provider=${event.provider} slug=${topUpSlug} +${topUp.days}d outcome=${grant.outcome}`,
    );
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private findSub(event: NormalizedSubscriptionEvent) {
    if (!event.providerSubscriptionId) return Promise.resolve(null);
    return this.prisma.subscription.findFirst({
      where: {
        provider: event.provider as PaymentProviderEnum,
        providerSubscriptionId: event.providerSubscriptionId,
      },
    });
  }

  private mapStatus(raw?: string): SubscriptionStatus | undefined {
    switch ((raw ?? '').toLowerCase()) {
      case 'active':
        return SubscriptionStatus.ACTIVE;
      case 'cancelled':
      case 'canceled':
        return SubscriptionStatus.CANCELLED;
      case 'expired':
        return SubscriptionStatus.EXPIRED;
      case 'past_due':
      case 'unpaid':
        return SubscriptionStatus.PAST_DUE;
      case 'paused':
        return SubscriptionStatus.PAUSED;
      default:
        return undefined;
    }
  }

  private calcPeriodEnd(billing: 'monthly' | 'annual'): Date {
    const d = new Date();
    if (billing === 'annual') {
      d.setFullYear(d.getFullYear() + 1);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    return d;
  }

  // ─── Referral Pro-Day Grants ──────────────────────────────────────────
  // The referral reward is free Pro time (not credits — credits are internal-only
  // under the "unlimited fair use" model). A grant is a non-renewing `referral-`
  // Pro subscription; if the recipient already pays, the days are banked and
  // applied when they lapse. See auth.service.grantReferralIfEligible.

  /** Whether the user currently has (or is mid-grace on) a NON-referral paid sub. */
  private hasPaidAccess(
    sub: {
      planSlug: string;
      status: SubscriptionStatus;
      providerSubscriptionId: string;
      currentPeriodEnd: Date;
    } | null,
  ): boolean {
    if (!sub) return false;
    // The admin "Change plan → Free" action leaves an ACTIVE row on the free
    // plan. That is not paid access: days granted to it must activate, because
    // a row that never lapses would keep them banked forever.
    if (sub.planSlug === 'free') return false;
    if (isTimeboxedProGrant(sub.providerSubscriptionId)) return false;
    if (sub.status === SubscriptionStatus.ACTIVE) return true;
    // Cancelled/past-due but still inside the paid period → treat as paid so a
    // referral grant never overwrites a sub the processor may still renew.
    const inGrace =
      sub.status === SubscriptionStatus.CANCELLED ||
      sub.status === SubscriptionStatus.PAST_DUE;
    return inGrace && sub.currentPeriodEnd.getTime() > Date.now();
  }

  /**
   * Grant `days` of free Pro earned via the referral program. Thin wrapper over
   * {@link grantTimeboxedProDays} stamped with the `referral-` prefix.
   */
  async grantProReferralDays(
    userId: string,
    days: number,
  ): Promise<{ outcome: 'banked' | 'activated'; until?: Date }> {
    return this.grantTimeboxedProDays(userId, days, REFERRAL_SUB_PREFIX);
  }

  /**
   * Grant `days` of Pro access purchased as a one-time "day pass" (a top-up).
   * Same lifecycle as a referral grant — see {@link grantTimeboxedProDays} — but
   * stamped with `daypass-` so paid passes are distinguishable from earned
   * rewards in analytics.
   */
  async grantPurchasedProDays(
    userId: string,
    days: number,
  ): Promise<{ outcome: 'banked' | 'activated'; until?: Date }> {
    return this.grantTimeboxedProDays(userId, days, DAYPASS_SUB_PREFIX);
  }

  /**
   * Grant `days` of a non-renewing Pro grant (referral reward or purchased day
   * pass, per `prefix`).
   *  - Recipient already pays (or is mid-grace) → BANK the days on the user; the
   *    hourly cron activates them once they drop to free. Their real sub is
   *    never touched. (The bank field is shared across grant sources.)
   *  - Otherwise → create/extend a non-renewing time-boxed Pro subscription.
   * Returns what happened, for logging/analytics.
   */
  private async grantTimeboxedProDays(
    userId: string,
    days: number,
    prefix: string,
  ): Promise<{ outcome: 'banked' | 'activated'; until?: Date }> {
    if (days <= 0) return { outcome: 'activated' };
    const label = prefix === DAYPASS_SUB_PREFIX ? 'Day-pass' : 'Referral';
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (this.hasPaidAccess(sub)) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { bankedProReferralDays: { increment: days } },
      });
      this.logger.log(
        `${label}: banked ${days} Pro-day(s) for user ${userId} (has active paid sub).`,
      );
      return { outcome: 'banked' };
    }

    const until = await this.activateTimeboxedProGrant(
      userId,
      days,
      prefix,
      sub,
    );
    return { outcome: 'activated', until };
  }

  /**
   * Create or extend the user's non-renewing Pro grant by `days`, stamped with
   * `prefix` (`referral-` or `daypass-`). Assumes the caller already confirmed the
   * user has no active paid access (else this would overwrite a paid sub). Seeds
   * Pro's credit allotment so the user isn't treated as "degraded" (which would
   * route them to the cheap model). Returns the new period end. Pass `existing`
   * to avoid a redundant read.
   */
  private async activateTimeboxedProGrant(
    userId: string,
    days: number,
    prefix: string = REFERRAL_SUB_PREFIX,
    existing?: {
      id: string;
      status: SubscriptionStatus;
      providerSubscriptionId: string;
      currentPeriodEnd: Date;
    } | null,
  ): Promise<Date> {
    const label = prefix === DAYPASS_SUB_PREFIX ? 'Day-pass' : 'Referral';
    const proPlan = getPlanBySlug('pro');
    const proCredits = proPlan?.credits ?? 1_430_000;
    const sub =
      existing !== undefined
        ? existing
        : await this.prisma.subscription.findUnique({ where: { userId } });

    const now = Date.now();
    const activeGrant =
      sub &&
      isTimeboxedProGrant(sub.providerSubscriptionId) &&
      sub.status === SubscriptionStatus.ACTIVE &&
      sub.currentPeriodEnd.getTime() > now;

    // Stack onto an unexpired time-boxed grant; otherwise start from now.
    const base = activeGrant ? sub.currentPeriodEnd.getTime() : now;
    const periodEnd = new Date(base + days * 24 * 60 * 60 * 1000);

    if (sub) {
      await this.prisma.subscription.update({
        where: { userId },
        data: {
          planSlug: 'pro',
          status: SubscriptionStatus.ACTIVE,
          // Keep an existing time-boxed identifier (so stacked days extend the
          // same grant); otherwise re-stamp a lapsed paid/other row with `prefix`.
          providerSubscriptionId: isTimeboxedProGrant(
            sub.providerSubscriptionId,
          )
            ? sub.providerSubscriptionId
            : `${prefix}${randomUUID()}`,
          provider: PaymentProviderEnum.LEMON_SQUEEZY,
          billingCycle: BillingCycle.MONTHLY,
          creditsPerPeriod: proCredits,
          currentPeriodStart: new Date(now),
          currentPeriodEnd: periodEnd,
          cancelledAt: null,
        },
      });
    } else {
      await this.prisma.subscription.create({
        data: {
          userId,
          planSlug: 'pro',
          status: SubscriptionStatus.ACTIVE,
          provider: PaymentProviderEnum.LEMON_SQUEEZY,
          providerSubscriptionId: `${prefix}${randomUUID()}`,
          providerCustomerId: `${prefix}cust-${userId}`,
          billingCycle: BillingCycle.MONTHLY,
          creditsPerPeriod: proCredits,
          currentPeriodStart: new Date(now),
          currentPeriodEnd: periodEnd,
        },
      });
    }

    // Seed Pro's credit allotment so isDegraded() stays false → real Pro model.
    await this.creditsService.resetCredits(userId, proCredits);

    this.logger.log(
      `${label}: activated Pro grant for user ${userId} until ${periodEnd.toISOString()} (+${days}d).`,
    );
    return periodEnd;
  }

  /**
   * Activate any banked referral Pro-days for a user who no longer has paid
   * access. Called by the hourly cron. No-op if nothing banked or the user is
   * currently paid. Zeroes the bank inside the same flow so days aren't lost or
   * double-applied.
   */
  async applyBankedReferralDays(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { bankedProReferralDays: true },
    });
    const days = user?.bankedProReferralDays ?? 0;
    if (days <= 0) return false;

    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    if (this.hasPaidAccess(sub)) return false; // still paid — leave banked

    // Banked days aren't tagged by source; reactivate under the referral prefix.
    await this.activateTimeboxedProGrant(
      userId,
      days,
      REFERRAL_SUB_PREFIX,
      sub,
    );
    await this.prisma.user.update({
      where: { id: userId },
      // Only clear what we consumed — a concurrent grant may have added more.
      data: { bankedProReferralDays: { decrement: days } },
    });
    this.logger.log(
      `Referral: applied ${days} banked Pro-day(s) for user ${userId}.`,
    );
    return true;
  }
}
