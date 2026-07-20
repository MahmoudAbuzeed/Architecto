import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import { PaymentProviderId } from './providers/payment-provider.interface';
import { CreditsService } from '../credits/credits.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import {
  SubscriptionStatus,
  BillingCycle,
  PaymentProvider,
} from '@prisma/client';
import { getPlanBySlug } from './plans.config';
import { SubscriptionService } from './subscription.service';

/** Number of days a PAST_DUE subscription can remain before being expired */
const PAST_DUE_GRACE_DAYS = 7;

@Injectable()
export class SubscriptionCronService {
  private readonly logger = new Logger(SubscriptionCronService.name);

  constructor(
    private prisma: PrismaService,
    private registry: PaymentProviderRegistry,
    private creditsService: CreditsService,
    private mailService: MailService,
    private subscriptionService: SubscriptionService,
  ) {}

  /**
   * Runs every hour to:
   * 1. Auto-renew managed subscriptions (admin-, manual-, ent_) when period ends
   * 2. Reconcile Lemon Squeezy subscriptions whose period has passed (missed webhooks)
   * 3. Expire PAST_DUE subscriptions after grace period
   */
  @Cron(CronExpression.EVERY_HOUR)
  async reconcileSubscriptions(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    // Advisory lock: with multiple instances, only one runs the reconciliation
    // each hour — otherwise credits would be reset and renewal emails sent N times.
    const ran = await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.SUBSCRIPTION_RECONCILE,
      async () => {
        this.logger.log('Starting subscription reconciliation...');

        await Promise.all([
          this.renewManagedSubscriptions(),
          this.reconcileProviderSubscriptions(),
          this.expirePastDueSubscriptions(),
          this.resetAnnualSubscriptionCreditsMonthly(),
          this.expireTimeboxedGrants(),
          this.applyBankedReferralGrants(),
        ]);

        this.logger.log('Subscription reconciliation complete.');
      },
    );
    if (!ran) {
      this.logger.debug(
        'Subscription reconciliation skipped (lock held by another instance).',
      );
    }
  }

  // ─── Managed Subscription Auto-Renewal ────────────────────────────────

  /**
   * Managed subscriptions (admin-, manual-, ent_) are not handled by Lemon Squeezy.
   * When their currentPeriodEnd passes, auto-extend the period and reset credits.
   */
  private async renewManagedSubscriptions(): Promise<void> {
    const managedSubs = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: { lt: new Date() },
        OR: [
          { providerSubscriptionId: { startsWith: 'admin-' } },
          { providerSubscriptionId: { startsWith: 'manual-' } },
          { providerSubscriptionId: { startsWith: 'ent_' } },
        ],
      },
      include: { user: { select: { email: true, name: true } } },
    });

    if (managedSubs.length === 0) return;

    this.logger.log(
      `Found ${managedSubs.length} managed subscription(s) to auto-renew.`,
    );

    for (const sub of managedSubs) {
      try {
        const newStart = new Date();
        const newEnd = this.calcNextPeriodEnd(sub.billingCycle);

        await this.prisma.subscription.update({
          where: { id: sub.id },
          data: {
            currentPeriodStart: newStart,
            currentPeriodEnd: newEnd,
            lastCreditResetAt: newStart,
          },
        });

        await this.creditsService.resetCredits(
          sub.userId,
          sub.creditsPerPeriod,
        );

        const plan = getPlanBySlug(sub.planSlug);
        if (sub.user && plan) {
          runInBackground(
            this.mailService.sendSubscriptionRenewedEmail(
              sub.user.email,
              sub.user.name,
              plan.name,
              sub.creditsPerPeriod,
            ),
            'mail.sendSubscriptionRenewedEmail',
            { logger: this.logger },
          );
        }

        this.logger.log(
          `Auto-renewed managed subscription ${sub.id}: user=${sub.userId} credits=${sub.creditsPerPeriod} nextEnd=${newEnd.toISOString()}`,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(
          `Failed to auto-renew managed subscription ${sub.id}: ${message}`,
        );
      }
    }
  }

  // ─── Provider Reconciliation ──────────────────────────────────────────

  /**
   * For real (non-managed) provider subscriptions whose period has passed,
   * query the provider API to see if they renewed (missed webhook) or
   * expired/cancelled. Providers without a status API (e.g. Paymob, which is
   * one-time / manual-renew) are skipped here and fall through to expiry.
   */
  private async reconcileProviderSubscriptions(): Promise<void> {
    const staleSubs = await this.prisma.subscription.findMany({
      where: {
        status: {
          in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLED],
        },
        currentPeriodEnd: { lt: new Date() },
        NOT: [
          { providerSubscriptionId: { startsWith: 'admin-' } },
          { providerSubscriptionId: { startsWith: 'manual-' } },
          { providerSubscriptionId: { startsWith: 'ent_' } },
          // Time-boxed Pro grants (referral rewards + purchased day passes) aren't
          // backed by a processor — expired by expireTimeboxedGrants(), never
          // reconciled against a provider API.
          { providerSubscriptionId: { startsWith: 'referral-' } },
          { providerSubscriptionId: { startsWith: 'daypass-' } },
        ],
      },
      include: { user: { select: { email: true, name: true } } },
    });

    if (staleSubs.length === 0) return;

    this.logger.log(
      `Found ${staleSubs.length} provider subscription(s) to reconcile.`,
    );

    for (const sub of staleSubs) {
      try {
        await this.reconcileProviderSubscription(sub);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(
          `Failed to reconcile subscription ${sub.id}: ${message}`,
        );
      }
    }
  }

  private async reconcileProviderSubscription(sub: {
    id: string;
    userId: string;
    planSlug: string;
    status: SubscriptionStatus;
    provider: PaymentProvider;
    providerSubscriptionId: string;
    billingCycle: BillingCycle;
    creditsPerPeriod: number;
    currentPeriodEnd: Date;
    user: { email: string; name: string | null } | null;
  }): Promise<void> {
    const provider = this.registry.get(sub.provider as PaymentProviderId);
    if (!provider.fetchSubscriptionStatus) {
      // One-time provider with no remote status — handled by expiry only.
      return;
    }
    const data = await provider.fetchSubscriptionStatus(
      sub.providerSubscriptionId,
    );

    if (!data) {
      this.logger.warn(
        `Could not fetch ${sub.provider} subscription ${sub.providerSubscriptionId} — skipping reconciliation for ${sub.id}`,
      );
      return;
    }

    const lsStatus = data.status;
    const renewsAt = data.renewsAt ?? null;
    const endsAt = data.endsAt ?? null;

    if (lsStatus === 'active' && renewsAt) {
      // Subscription renewed but we missed the webhook — update period and reset credits
      const newPeriodEnd = new Date(renewsAt);

      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: {
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: new Date(),
          currentPeriodEnd: newPeriodEnd,
          lastCreditResetAt: new Date(),
        },
      });

      await this.creditsService.resetCredits(sub.userId, sub.creditsPerPeriod);

      this.logger.log(
        `Reconciled subscription ${sub.id}: renewed (missed webhook). Credits reset to ${sub.creditsPerPeriod}. Next renewal: ${newPeriodEnd.toISOString()}`,
      );
    } else if (lsStatus === 'expired') {
      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: { status: SubscriptionStatus.EXPIRED },
      });

      const plan = getPlanBySlug(sub.planSlug);
      if (sub.user && plan) {
        runInBackground(
          this.mailService.sendSubscriptionCancelledEmail(
            sub.user.email,
            sub.user.name ?? sub.user.email,
            plan.name,
          ),
          'mail.sendSubscriptionCancelledEmail',
          { logger: this.logger },
        );
      }

      this.logger.log(`Reconciled subscription ${sub.id}: marked EXPIRED`);
    } else if (lsStatus === 'cancelled') {
      const newEnd = endsAt ? new Date(endsAt) : sub.currentPeriodEnd;

      if (sub.status !== SubscriptionStatus.CANCELLED) {
        await this.prisma.subscription.update({
          where: { id: sub.id },
          data: {
            status: SubscriptionStatus.CANCELLED,
            currentPeriodEnd: newEnd,
            cancelledAt: new Date(),
          },
        });
      }

      this.logger.log(
        `Reconciled subscription ${sub.id}: confirmed CANCELLED, ends at ${newEnd.toISOString()}`,
      );
    } else if (lsStatus === 'past_due') {
      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: { status: SubscriptionStatus.PAST_DUE },
      });

      this.logger.log(`Reconciled subscription ${sub.id}: marked PAST_DUE`);
    } else if (lsStatus === 'paused') {
      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: { status: SubscriptionStatus.PAUSED },
      });

      this.logger.log(`Reconciled subscription ${sub.id}: marked PAUSED`);
    } else {
      this.logger.warn(
        `Reconciliation: unexpected LS status "${lsStatus}" for subscription ${sub.id}`,
      );
    }
  }

  // ─── PAST_DUE Grace Period Expiry ─────────────────────────────────────

  /**
   * Expire PAST_DUE subscriptions that have exceeded the grace period.
   * This ensures unpaid subscriptions don't stay in limbo forever.
   */
  private async expirePastDueSubscriptions(): Promise<void> {
    const graceDeadline = new Date(
      Date.now() - PAST_DUE_GRACE_DAYS * 24 * 60 * 60 * 1000,
    );

    const pastDueSubs = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.PAST_DUE,
        currentPeriodEnd: { lt: graceDeadline },
      },
      include: { user: { select: { email: true, name: true } } },
    });

    if (pastDueSubs.length === 0) return;

    this.logger.log(
      `Found ${pastDueSubs.length} PAST_DUE subscription(s) past grace period — expiring.`,
    );

    for (const sub of pastDueSubs) {
      try {
        await this.prisma.subscription.update({
          where: { id: sub.id },
          data: { status: SubscriptionStatus.EXPIRED },
        });

        const plan = getPlanBySlug(sub.planSlug);
        if (sub.user && plan) {
          runInBackground(
            this.mailService.sendSubscriptionCancelledEmail(
              sub.user.email,
              sub.user.name ?? sub.user.email,
              plan.name,
            ),
            'mail.sendSubscriptionCancelledEmail',
            { logger: this.logger },
          );
        }

        this.logger.log(
          `Expired PAST_DUE subscription ${sub.id}: user=${sub.userId} (grace period exceeded)`,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(
          `Failed to expire PAST_DUE subscription ${sub.id}: ${message}`,
        );
      }
    }
  }

  // ─── Referral Pro-Grant Lifecycle ─────────────────────────────────────

  /**
   * Expire time-boxed Pro grants (referral rewards + purchased `daypass-` passes)
   * whose period has ended, dropping the user back to free. These are NON-renewing
   * (unlike admin-/manual-/ent_ managed subs) and aren't backed by a processor, so
   * no other cron path expires them.
   */
  private async expireTimeboxedGrants(): Promise<void> {
    const due = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: { lt: new Date() },
        OR: [
          { providerSubscriptionId: { startsWith: 'referral-' } },
          { providerSubscriptionId: { startsWith: 'daypass-' } },
        ],
      },
      select: { id: true, userId: true },
    });

    if (due.length === 0) return;

    await this.prisma.subscription.updateMany({
      where: { id: { in: due.map((s) => s.id) } },
      data: { status: SubscriptionStatus.EXPIRED },
    });

    // The credits were only seeded to power the grant (so the Pro model wasn't
    // degraded to Haiku). Zero them on expiry — the freemium gates depend on
    // free users having 0 credits, so leftover balance would unlock paid
    // features. See chat.service "locks naturally via checkBalance".
    await this.prisma.user.updateMany({
      where: { id: { in: due.map((s) => s.userId) } },
      data: { credits: 0 },
    });

    this.logger.log(
      `Expired ${due.length} time-boxed Pro grant(s) — users dropped to free (credits cleared).`,
    );
  }

  /**
   * Activate banked referral Pro-days for any user who no longer has active paid
   * access (their days were withheld while they were paying). Delegates the
   * grant + bank-clearing to SubscriptionService so the logic lives in one place.
   */
  private async applyBankedReferralGrants(): Promise<void> {
    const pending = await this.prisma.user.findMany({
      where: { bankedProReferralDays: { gt: 0 } },
      select: { id: true },
    });

    if (pending.length === 0) return;

    let applied = 0;
    for (const { id } of pending) {
      try {
        if (await this.subscriptionService.applyBankedReferralDays(id)) {
          applied++;
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(
          `Failed to apply banked referral days for user ${id}: ${message}`,
        );
      }
    }

    if (applied > 0) {
      this.logger.log(
        `Activated banked referral Pro-days for ${applied} user(s).`,
      );
    }
  }

  // ─── Annual Subscription Monthly Credit Reset ──────────────────────────

  /**
   * Annual subscriptions pay once per year but credits should reset every month.
   * This finds active annual subs where 30+ days have passed since the last
   * credit reset and resets their credits without changing the billing period.
   */
  private async resetAnnualSubscriptionCreditsMonthly(): Promise<void> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const annualSubs = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.ANNUAL,
        // lastCreditResetAt is null (never reset) or older than 30 days
        OR: [
          { lastCreditResetAt: null },
          { lastCreditResetAt: { lt: thirtyDaysAgo } },
        ],
        // Only if the subscription hasn't expired yet
        currentPeriodEnd: { gt: new Date() },
      },
      include: { user: { select: { email: true, name: true } } },
    });

    if (annualSubs.length === 0) return;

    this.logger.log(
      `Found ${annualSubs.length} annual subscription(s) due for monthly credit reset.`,
    );

    for (const sub of annualSubs) {
      try {
        await this.creditsService.resetCredits(
          sub.userId,
          sub.creditsPerPeriod,
        );

        await this.prisma.subscription.update({
          where: { id: sub.id },
          data: { lastCreditResetAt: new Date() },
        });

        const plan = getPlanBySlug(sub.planSlug);
        if (sub.user && plan) {
          runInBackground(
            this.mailService.sendSubscriptionRenewedEmail(
              sub.user.email,
              sub.user.name,
              plan.name,
              sub.creditsPerPeriod,
            ),
            'mail.sendSubscriptionRenewedEmail',
            { logger: this.logger },
          );
        }

        this.logger.log(
          `Monthly credit reset for annual subscription ${sub.id}: user=${sub.userId} credits=${sub.creditsPerPeriod}`,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(
          `Failed monthly credit reset for annual subscription ${sub.id}: ${message}`,
        );
      }
    }
  }

  // ─── Helpers ──────────────────────────────────────────────────────────

  private calcNextPeriodEnd(billingCycle: BillingCycle): Date {
    const d = new Date();
    if (billingCycle === BillingCycle.ANNUAL) {
      d.setFullYear(d.getFullYear() + 1);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    return d;
  }
}
