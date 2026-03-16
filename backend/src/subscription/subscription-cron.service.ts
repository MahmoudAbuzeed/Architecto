import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { CreditsService } from '../credits/credits.service';
import { MailService } from '../mail/mail.service';
import { SubscriptionStatus, BillingCycle, CreditTransactionType } from '@prisma/client';
import { getPlanBySlug } from './plans.config';

@Injectable()
export class SubscriptionCronService {
  private readonly logger = new Logger(SubscriptionCronService.name);

  constructor(
    private prisma: PrismaService,
    private lemonSqueezyService: LemonSqueezyService,
    private creditsService: CreditsService,
    private mailService: MailService,
  ) {}

  /**
   * Runs every hour to reconcile subscriptions whose currentPeriodEnd has passed
   * but status is still ACTIVE or CANCELLED. This catches missed webhooks.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async reconcileExpiredSubscriptions(): Promise<void> {
    this.logger.log('Starting subscription reconciliation...');

    const staleSubscriptions = await this.prisma.subscription.findMany({
      where: {
        status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLED] },
        currentPeriodEnd: { lt: new Date() },
      },
      include: { user: { select: { email: true, name: true } } },
    });

    if (staleSubscriptions.length === 0) {
      this.logger.log('No stale subscriptions found.');
      return;
    }

    this.logger.log(`Found ${staleSubscriptions.length} stale subscription(s) to reconcile.`);

    for (const sub of staleSubscriptions) {
      try {
        await this.reconcileSubscription(sub);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(`Failed to reconcile subscription ${sub.id}: ${message}`);
      }
    }

    this.logger.log('Subscription reconciliation complete.');
  }

  private async reconcileSubscription(
    sub: {
      id: string;
      userId: string;
      planSlug: string;
      status: SubscriptionStatus;
      lemonSqueezySubscriptionId: string;
      billingCycle: BillingCycle;
      creditsPerPeriod: number;
      currentPeriodEnd: Date;
      user: { email: string; name: string | null } | null;
    },
  ): Promise<void> {
    const lsSubId = sub.lemonSqueezySubscriptionId;
    const isManaged = lsSubId.startsWith('admin-') || lsSubId.startsWith('manual-') || lsSubId.startsWith('ent_');

    if (isManaged) {
      this.logger.log(`Skipping managed subscription ${sub.id} (${lsSubId})`);
      return;
    }

    // Fetch current state from Lemon Squeezy
    const lsData = await this.lemonSqueezyService.getSubscription(lsSubId);

    if (!lsData) {
      this.logger.warn(`Could not fetch LS subscription ${lsSubId} — skipping reconciliation for ${sub.id}`);
      return;
    }

    const lsStatus = lsData.status as string;
    const renewsAt = lsData.renews_at as string | null;
    const endsAt = lsData.ends_at as string | null;

    if (lsStatus === 'active' && renewsAt) {
      // Subscription renewed but we missed the webhook — update period and reset credits
      const newPeriodEnd = new Date(renewsAt);

      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: {
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: new Date(),
          currentPeriodEnd: newPeriodEnd,
        },
      });

      await this.creditsService.resetCredits(sub.userId, sub.creditsPerPeriod);

      this.logger.log(
        `Reconciled subscription ${sub.id}: renewed (missed webhook). Credits reset to ${sub.creditsPerPeriod}. Next renewal: ${newPeriodEnd.toISOString()}`,
      );
    } else if (lsStatus === 'expired') {
      // Subscription expired — mark it
      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: { status: SubscriptionStatus.EXPIRED },
      });

      const plan = getPlanBySlug(sub.planSlug);
      if (sub.user && plan) {
        this.mailService
          .sendSubscriptionCancelledEmail(sub.user.email, sub.user.name ?? sub.user.email, plan.name)
          .catch(() => {});
      }

      this.logger.log(`Reconciled subscription ${sub.id}: marked EXPIRED`);
    } else if (lsStatus === 'cancelled') {
      // Still cancelled, waiting for period end — update end date if available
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

      this.logger.log(`Reconciled subscription ${sub.id}: confirmed CANCELLED, ends at ${newEnd.toISOString()}`);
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
      this.logger.warn(`Reconciliation: unexpected LS status "${lsStatus}" for subscription ${sub.id}`);
    }
  }
}
