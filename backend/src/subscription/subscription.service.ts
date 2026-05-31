import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import {
  CreditTransactionType,
  SubscriptionStatus,
  BillingCycle,
} from '@prisma/client';
import {
  PLANS,
  TOP_UPS,
  getPlanBySlug,
  getTopUpBySlug,
  getPlanByVariantId,
} from './plans.config';
import { LemonSqueezyService, LsWebhookEvent } from './lemonsqueezy.service';
import type { LsWebhookData, LsWebhookMeta } from './types/ls-webhook-payload';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private creditsService: CreditsService,
    private mailService: MailService,
    private lemonSqueezyService: LemonSqueezyService,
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
        limits: p.limits,
      })),
      topUps: TOP_UPS.map((t) => ({
        slug: t.slug,
        name: t.name,
        price: t.price,
        credits: t.credits,
      })),
    };
  }

  /**
   * Resolve the Lemon Squeezy variant ID for a plan from environment variables.
   */
  private getLsVariantId(envKey: string | undefined): string {
    if (!envKey) return '';
    return this.configService.get<string>(envKey, '');
  }

  async createCheckoutUrl(
    userId: string,
    planSlug: string,
    billing: 'monthly' | 'annual' = 'monthly',
  ): Promise<string> {
    const plan = getPlanBySlug(planSlug);
    if (!plan || plan.price === 0) {
      throw new BadRequestException(`Invalid plan: ${planSlug}`);
    }

    const envKey =
      billing === 'annual'
        ? plan.lsAnnualVariantIdEnvKey
        : plan.lsMonthlyVariantIdEnvKey;
    const variantId = this.getLsVariantId(envKey);
    if (!variantId) {
      throw new BadRequestException(
        `Lemon Squeezy variant ID not configured for plan "${planSlug}" (${billing}). Set ${envKey} in environment.`,
      );
    }

    const storeId = this.configService.get<string>('LEMONSQUEEZY_STORE_ID', '');
    if (!storeId) {
      throw new BadRequestException('LEMONSQUEEZY_STORE_ID is not configured.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );
    const redirectUrl = `${frontendUrl}/subscription/callback`;

    // If the user already has a renewing LS-managed subscription, treat this as
    // a plan change: update the existing LS subscription's variant rather than
    // creating a new checkout. Creating a new checkout leaves the old
    // subscription active in Lemon Squeezy, causing the customer to be billed
    // twice on the next renewal (one for each variant).
    const existing = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    const willKeepRenewing =
      !!existing &&
      (existing.status === SubscriptionStatus.ACTIVE ||
        existing.status === SubscriptionStatus.PAUSED ||
        existing.status === SubscriptionStatus.PAST_DUE);

    if (existing && willKeepRenewing && existing.lemonSqueezySubscriptionId) {
      const lsSubId = existing.lemonSqueezySubscriptionId;
      const isInternallyManaged =
        lsSubId.startsWith('admin-') ||
        lsSubId.startsWith('manual-') ||
        lsSubId.startsWith('ent_');

      if (!isInternallyManaged) {
        const targetCycle =
          billing === 'annual' ? BillingCycle.ANNUAL : BillingCycle.MONTHLY;
        const samePlan =
          existing.planSlug === planSlug &&
          existing.billingCycle === targetCycle;

        if (samePlan) {
          throw new BadRequestException(
            `You are already subscribed to the ${plan.name} plan (${billing}).`,
          );
        }

        await this.lemonSqueezyService.updateSubscriptionVariant(
          lsSubId,
          variantId,
        );
        this.logger.log(
          `Plan change initiated: user=${userId} ${existing.planSlug}/${existing.billingCycle} → ${planSlug}/${targetCycle} (lsSub=${lsSubId})`,
        );

        // No checkout flow is needed — LS charges the customer's saved payment
        // method immediately and fires `subscription_updated` (and
        // `subscription_payment_success`) webhooks, which the existing
        // handlers use to update the DB and grant credits. Send the user
        // straight to the callback page so the UI reloads their profile.
        return `${redirectUrl}?upgraded=1`;
      }
    }

    const result = await this.lemonSqueezyService.createCheckout({
      storeId,
      variantId,
      userId,
      email: user.email,
      name: user.name ?? user.email,
      redirectUrl,
      planSlug,
      billing,
      isTopUp: false,
    });

    return result.url;
  }

  async createTopUpCheckout(
    userId: string,
    topUpSlug: string,
  ): Promise<string> {
    const topUp = getTopUpBySlug(topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${topUpSlug}`);
    }

    const variantId = this.getLsVariantId(topUp.lsVariantIdEnvKey);
    if (!variantId) {
      throw new BadRequestException(
        `Lemon Squeezy variant ID not configured for top-up "${topUpSlug}". Set ${topUp.lsVariantIdEnvKey} in environment.`,
      );
    }

    const storeId = this.configService.get<string>('LEMONSQUEEZY_STORE_ID', '');
    if (!storeId) {
      throw new BadRequestException('LEMONSQUEEZY_STORE_ID is not configured.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );
    const redirectUrl = `${frontendUrl}/subscription/callback?topup=1`;

    const result = await this.lemonSqueezyService.createCheckout({
      storeId,
      variantId,
      userId,
      email: user.email,
      name: user.name ?? user.email,
      redirectUrl,
      isTopUp: true,
      topUpSlug,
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
    return {
      ...subscription,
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
    if (!subscription || !subscription.lemonSqueezyCustomerId) return null;

    // Lemon Squeezy provides a customer portal URL
    const portalUrl = `https://app.lemonsqueezy.com/my-orders`;
    return { url: portalUrl };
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

    const lsSubId = subscription.lemonSqueezySubscriptionId;
    const isManaged =
      lsSubId.startsWith('admin-') ||
      lsSubId.startsWith('manual-') ||
      lsSubId.startsWith('ent_');

    if (!isManaged) {
      // Cancel via Lemon Squeezy API (stays active until period end)
      await this.lemonSqueezyService.cancelSubscription(lsSubId);
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    // Notify user about cancellation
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

  // ─── Lemon Squeezy Webhook Handling ───────────────────────────────────────────

  async handleLemonSqueezyWebhook(event: LsWebhookEvent): Promise<void> {
    const { eventName, data, meta } = event;

    this.logger.log(`LS webhook: ${eventName}`);

    switch (eventName) {
      case 'subscription_created':
        await this.handleSubscriptionCreated(data, meta);
        break;
      case 'subscription_updated':
        await this.handleSubscriptionUpdated(data, meta);
        break;
      case 'subscription_payment_success':
        await this.handleSubscriptionPaymentSuccess(data);
        break;
      case 'subscription_payment_failed':
        await this.handleSubscriptionPaymentFailed(data);
        break;
      case 'subscription_expired':
        await this.handleSubscriptionExpired(data);
        break;
      case 'order_created':
        await this.handleOrderCreated(data, meta);
        break;
      default:
        this.logger.log(`Unhandled LS event: ${eventName}`);
    }
  }

  private async handleSubscriptionCreated(
    data: LsWebhookData,
    meta: LsWebhookMeta,
  ): Promise<void> {
    const attrs = data?.attributes ?? {};
    const { userId, planSlug, billing } =
      this.lemonSqueezyService.extractCustomData(meta);

    if (!userId) {
      this.logger.error('subscription_created: no user_id in custom_data');
      return;
    }

    const plan = getPlanBySlug(planSlug);
    if (!plan) {
      this.logger.error(
        `subscription_created: unknown plan slug "${planSlug}"`,
      );
      return;
    }

    const lsSubscriptionId = String(data?.id ?? '');
    const lsCustomerId = String(attrs.customer_id ?? '');
    const lsOrderId = String(attrs.order_id ?? '');
    const status =
      attrs.status === 'active'
        ? SubscriptionStatus.ACTIVE
        : SubscriptionStatus.PAUSED;

    const renewsAt: string | null = attrs.renews_at ?? null;
    const periodStart = new Date();
    const periodEnd = renewsAt
      ? new Date(renewsAt)
      : this.calcPeriodEnd(billing);

    const userCredits = plan.creditsPerSeat ?? plan.credits;

    // If this user already has a renewing LS subscription with a *different*
    // LS subscription ID, the new webhook represents a parallel checkout (e.g.
    // the user upgraded by buying a second plan through an external LS link
    // instead of going through createCheckoutUrl). The old subscription is
    // still alive in Lemon Squeezy and will bill again on the next renewal,
    // so cancel it before we overwrite our reference to it.
    const previous = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    const isUpgradeFromExistingLsSub =
      !!previous &&
      !!previous.lemonSqueezySubscriptionId &&
      previous.lemonSqueezySubscriptionId !== lsSubscriptionId &&
      (previous.status === SubscriptionStatus.ACTIVE ||
        previous.status === SubscriptionStatus.PAUSED ||
        previous.status === SubscriptionStatus.PAST_DUE);

    if (isUpgradeFromExistingLsSub) {
      const oldLsSubId = previous!.lemonSqueezySubscriptionId;
      const isInternallyManaged =
        oldLsSubId.startsWith('admin-') ||
        oldLsSubId.startsWith('manual-') ||
        oldLsSubId.startsWith('ent_');
      if (!isInternallyManaged) {
        const cancelled =
          await this.lemonSqueezyService.cancelSubscription(oldLsSubId);
        this.logger.log(
          `subscription_created: cancelled previous LS sub ${oldLsSubId} for user=${userId} (replaced by ${lsSubscriptionId}, cancelled=${cancelled})`,
        );
      }
    }

    await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planSlug,
        status,
        lemonSqueezySubscriptionId: lsSubscriptionId,
        lemonSqueezyCustomerId: lsCustomerId,
        lemonSqueezyOrderId: lsOrderId,
        billingCycle:
          billing === 'annual' ? BillingCycle.ANNUAL : BillingCycle.MONTHLY,
        creditsPerPeriod: userCredits,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        lastCreditResetAt: periodStart,
        cancelledAt: null,
      },
      update: {
        planSlug,
        status,
        lemonSqueezySubscriptionId: lsSubscriptionId,
        lemonSqueezyCustomerId: lsCustomerId,
        lemonSqueezyOrderId: lsOrderId,
        billingCycle:
          billing === 'annual' ? BillingCycle.ANNUAL : BillingCycle.MONTHLY,
        creditsPerPeriod: userCredits,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        lastCreditResetAt: periodStart,
        cancelledAt: null,
      },
    });

    // Grant credits on activation
    if (status === SubscriptionStatus.ACTIVE) {
      await this.creditsService.addCredits(
        userId,
        userCredits,
        CreditTransactionType.SUBSCRIPTION_GRANT,
        isUpgradeFromExistingLsSub
          ? `Plan changed to ${plan.name}`
          : `Subscribed to ${plan.name} plan`,
      );

      this.logger.log(
        `Subscription activated: user=${userId} plan=${planSlug} credits=${userCredits} upgrade=${isUpgradeFromExistingLsSub}`,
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
      // Admin "New Subscriber" notification is deferred to
      // handleSubscriptionPaymentSuccess (billing_reason === 'initial') so it
      // only fires after the initial invoice is confirmed paid — LS can mark
      // a subscription `active` optimistically before money actually settles,
      // which previously caused phantom "New Paying Customer!" alerts.
    }
  }

  private async handleSubscriptionUpdated(
    data: LsWebhookData,
    meta: LsWebhookMeta,
  ): Promise<void> {
    const attrs = data?.attributes ?? {};
    const lsSubscriptionId = String(data?.id ?? '');

    const subscription = await this.prisma.subscription.findFirst({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
    });

    if (!subscription) {
      // Could be a new subscription not yet seen — try via custom data
      const { userId } = this.lemonSqueezyService.extractCustomData(meta);
      if (!userId) {
        this.logger.warn(
          `subscription_updated: no subscription found for LS id=${lsSubscriptionId}`,
        );
        return;
      }
      // Fall through to created handler logic
      await this.handleSubscriptionCreated(data, meta);
      return;
    }

    const lsStatus = attrs.status as string;
    let newStatus = subscription.status;

    if (lsStatus === 'active') newStatus = SubscriptionStatus.ACTIVE;
    else if (lsStatus === 'cancelled') newStatus = SubscriptionStatus.CANCELLED;
    else if (lsStatus === 'expired') newStatus = SubscriptionStatus.EXPIRED;
    else if (lsStatus === 'past_due') newStatus = SubscriptionStatus.PAST_DUE;
    else if (lsStatus === 'paused') newStatus = SubscriptionStatus.PAUSED;

    const renewsAt: string | null = attrs.renews_at ?? null;
    const endsAt: string | null = attrs.ends_at ?? null;

    // Detect plan change via variant_id
    const lsVariantId = String(attrs.variant_id ?? '');
    let newPlanSlug = subscription.planSlug;
    let newCreditsPerPeriod = subscription.creditsPerPeriod;
    let newBillingCycle = subscription.billingCycle;

    if (lsVariantId) {
      const match = getPlanByVariantId(lsVariantId, (key) =>
        this.configService.get<string>(key),
      );
      if (match && match.plan.slug !== subscription.planSlug) {
        const newPlanCredits = match.plan.creditsPerSeat ?? match.plan.credits;

        newPlanSlug = match.plan.slug;
        newCreditsPerPeriod = newPlanCredits;
        newBillingCycle =
          match.billing === 'annual'
            ? BillingCycle.ANNUAL
            : BillingCycle.MONTHLY;

        // Grant full new plan credits — user paid full price for the new plan
        await this.creditsService.addCredits(
          subscription.userId,
          newPlanCredits,
          CreditTransactionType.SUBSCRIPTION_GRANT,
          `Plan changed from ${subscription.planSlug} to ${match.plan.slug}: +${newPlanCredits.toLocaleString()} credits`,
        );

        this.logger.log(
          `Plan changed: user=${subscription.userId} ${subscription.planSlug} → ${match.plan.slug} granted=${newPlanCredits}`,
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
        currentPeriodEnd: renewsAt
          ? new Date(renewsAt)
          : endsAt
            ? new Date(endsAt)
            : subscription.currentPeriodEnd,
        cancelledAt: attrs.cancelled
          ? (subscription.cancelledAt ?? new Date())
          : null,
      },
    });

    this.logger.log(
      `Subscription updated: lsId=${lsSubscriptionId} status=${newStatus} plan=${newPlanSlug}`,
    );
  }

  private async handleSubscriptionPaymentSuccess(
    data: LsWebhookData,
  ): Promise<void> {
    const attrs = data?.attributes ?? {};
    const lsSubscriptionId = String(attrs.subscription_id ?? data?.id ?? '');

    // Only process confirmed-paid invoices. LS subscription-invoice status
    // values are pending/paid/void/refunded — anything other than `paid` means
    // money has not actually moved.
    const invoiceStatus = String(attrs.status ?? '').toLowerCase();
    if (invoiceStatus && invoiceStatus !== 'paid') {
      this.logger.log(
        `subscription_payment_success: invoice not paid (status=${invoiceStatus}) for LS sub=${lsSubscriptionId} — skipping`,
      );
      return;
    }

    const subscription = await this.prisma.subscription.findFirst({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
      include: { user: { select: { email: true, name: true } } },
    });

    if (!subscription) {
      this.logger.warn(
        `subscription_payment_success: no subscription for LS id=${lsSubscriptionId}`,
      );
      return;
    }

    const billing = subscription.billingCycle;
    const newStart = new Date();
    const newEnd = this.calcPeriodEnd(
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
    const billingReason = String(attrs.billing_reason ?? '').toLowerCase();
    const isInitialPayment = billingReason === 'initial';

    if (subscription.user && plan) {
      if (isInitialPayment) {
        // First confirmed-paid invoice for this subscription — this is when
        // we know money actually landed in Lemon Squeezy, so this is the
        // right moment to alert admins about a new paying customer.
        runInBackground(
          this.mailService.sendAdminNewSubscriptionEmail(
            {
              name: subscription.user.name,
              email: subscription.user.email,
            },
            plan.name,
            subscription.creditsPerPeriod,
          ),
          'mail.sendAdminNewSubscriptionEmail',
          { logger: this.logger },
        );
      } else {
        runInBackground(
          this.mailService.sendSubscriptionRenewedEmail(
            subscription.user.email,
            subscription.user.name,
            plan.name,
            subscription.creditsPerPeriod,
          ),
          'mail.sendSubscriptionRenewedEmail',
          { logger: this.logger },
        );
      }
    }

    this.logger.log(
      `Subscription payment success: user=${subscription.userId} reason=${billingReason || 'unknown'} credits=${subscription.creditsPerPeriod} reset`,
    );
  }

  private async handleSubscriptionPaymentFailed(
    data: LsWebhookData,
  ): Promise<void> {
    const attrs = data?.attributes ?? {};
    const lsSubscriptionId = String(attrs.subscription_id ?? data?.id ?? '');

    const subscription = await this.prisma.subscription.findFirst({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
    });

    if (!subscription) {
      this.logger.warn(
        `subscription_payment_failed: no subscription for LS id=${lsSubscriptionId}`,
      );
      return;
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: SubscriptionStatus.PAST_DUE },
    });

    // Notify user and admin about payment failure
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

  private async handleSubscriptionExpired(data: LsWebhookData): Promise<void> {
    const lsSubscriptionId = String(data?.id ?? '');

    const subscription = await this.prisma.subscription.findFirst({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
      include: { user: { select: { email: true, name: true } } },
    });

    if (!subscription) {
      this.logger.warn(
        `subscription_expired: no subscription for LS id=${lsSubscriptionId}`,
      );
      return;
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: SubscriptionStatus.EXPIRED },
    });

    const plan = getPlanBySlug(subscription.planSlug);
    if (subscription.user && plan) {
      runInBackground(
        this.mailService.sendSubscriptionCancelledEmail(
          subscription.user.email,
          subscription.user.name,
          plan.name,
        ),
        'mail.sendSubscriptionCancelledEmail',
        { logger: this.logger },
      );
    }

    this.logger.log(`Subscription expired: user=${subscription.userId}`);
  }

  /**
   * Handle one-time order_created events (top-up purchases).
   * Only processed when is_top_up=true is passed in custom_data.
   */

  private async handleOrderCreated(
    data: LsWebhookData,
    meta: LsWebhookMeta,
  ): Promise<void> {
    const { userId, isTopUp, topUpSlug } =
      this.lemonSqueezyService.extractCustomData(meta);

    if (!isTopUp) {
      // Regular subscription orders are handled by subscription_created
      return;
    }

    if (!userId || !topUpSlug) {
      this.logger.error(
        'order_created (top-up): missing user_id or top_up_slug in custom_data',
      );
      return;
    }

    const topUp = getTopUpBySlug(topUpSlug);
    if (!topUp) {
      this.logger.error(`order_created: unknown top-up slug "${topUpSlug}"`);
      return;
    }

    const orderStatus = data?.attributes?.status ?? '';
    if (orderStatus !== 'paid') {
      this.logger.log(
        `order_created: order not paid yet (status=${orderStatus}), skipping credit grant`,
      );
      return;
    }

    await this.creditsService.addCredits(
      userId,
      topUp.credits,
      CreditTransactionType.TOP_UP,
      `${topUp.name}: +${topUp.credits.toLocaleString()} credits`,
    );

    // Notify user about top-up purchase
    const topUpUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (topUpUser) {
      runInBackground(
        this.mailService.sendTopUpConfirmEmail(
          topUpUser.email,
          topUpUser.name,
          topUp.credits,
          topUp.name,
        ),
        'mail.sendTopUpConfirmEmail',
        { logger: this.logger },
      );
    }

    this.logger.log(
      `Top-up applied: user=${userId} slug=${topUpSlug} +${topUp.credits} credits`,
    );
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
}
