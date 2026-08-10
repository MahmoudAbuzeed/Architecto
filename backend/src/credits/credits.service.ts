import { Injectable, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import {
  CreditTransactionType,
  Prisma,
  SubscriptionStatus,
} from '@prisma/client';

const LOW_CREDIT_THRESHOLD = 5_000;

@Injectable()
export class CreditsService {
  private readonly logger = new Logger(CreditsService.name);
  private readonly lowCreditNotified = new Set<string>();

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async getBalance(
    userId: string,
  ): Promise<{ credits: number; totalCreditsUsed: number }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true, totalCreditsUsed: true },
    });
    return {
      credits: user?.credits ?? 0,
      totalCreditsUsed: user?.totalCreditsUsed ?? 0,
    };
  }

  /**
   * Whether the user currently has PAID access — used to "degrade, don't block"
   * metered features and to suppress the out-of-credits/low-credit emails (both
   * contradict what a paying user is promised). "Active" here means currently
   * entitled: an ACTIVE sub, OR a CANCELLED/PAST_DUE sub still inside its paid
   * period — cancelling only stops auto-renew; access runs to currentPeriodEnd,
   * after which the cron flips the row to EXPIRED. Mirrors
   * PlanLimitService.subscriptionEntitlesPaidPlan. Queried directly (not via
   * PlanLimitService) to avoid a Credits↔Subscription module DI cycle.
   */
  private async hasActiveSubscription(userId: string): Promise<boolean> {
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
      select: { status: true, currentPeriodEnd: true },
    });
    if (!sub) return false;
    if (sub.status === SubscriptionStatus.ACTIVE) return true;
    const inGrace =
      sub.status === SubscriptionStatus.CANCELLED ||
      sub.status === SubscriptionStatus.PAST_DUE;
    return inGrace && !!sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() > Date.now();
  }

  /**
   * Funds gate for metered features. ACTIVE subscribers are NEVER hard-blocked
   * here — they sell "unlimited (fair use)", so a subscriber who has burned their
   * invisible monthly ceiling keeps being served (the model-selection paths
   * degrade them to Haiku via PlanLimitService.isDegraded). Only non-subscribers
   * with no credits are stopped (they see the upgrade/top-up prompt).
   */
  async checkBalance(userId: string): Promise<void> {
    const { credits } = await this.getBalance(userId);
    if (credits > 0) return;
    if (await this.hasActiveSubscription(userId)) return; // degrade, don't block
    throw new ForbiddenException(
      'You have run out of credits. Please subscribe or purchase a top-up to continue.',
    );
  }

  async deductCredits(
    userId: string,
    amount: number,
    metadata?: Record<string, unknown>,
  ): Promise<number> {
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { credits: true },
      });
      if (!user) throw new ForbiddenException('User not found');

      const newCredits = Math.max(0, user.credits - amount);
      const actualDeducted = user.credits - newCredits;

      await tx.user.update({
        where: { id: userId },
        data: {
          credits: newCredits,
          totalCreditsUsed: { increment: actualDeducted },
        },
      });

      await tx.creditTransaction.create({
        data: {
          userId,
          amount: -actualDeducted,
          type: CreditTransactionType.USAGE,
          description: `Used ${actualDeducted} credits`,
          metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
        },
      });

      return newCredits;
    });

    this.logger.log(
      `Deducted ${amount} credits from user ${userId}. Remaining: ${result}`,
    );

    // Credit-balance warning emails ("you've used all your credits" / "running
    // on fumes") only make sense for users who can actually run out. Active
    // subscribers are "unlimited" — they degrade to a lighter model instead of
    // being blocked and never see a draining-credits number, so sending them
    // these old-model emails contradicts what they're paying for. Skip both for
    // subscribers; only pay for the subscription lookup when a threshold is hit.
    const crossedDepleted = result === 0;
    const crossedLow =
      result > 0 &&
      result <= LOW_CREDIT_THRESHOLD &&
      !this.lowCreditNotified.has(userId);

    if (
      (crossedDepleted || crossedLow) &&
      !(await this.hasActiveSubscription(userId))
    ) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });
      if (user && crossedDepleted) {
        runInBackground(
          this.mailService.sendCreditsDepletedEmail(user.email, user.name),
          'mail.sendCreditsDepletedEmail',
          { logger: this.logger },
        );
      } else if (user) {
        // Send low-credit warning once per session (avoid spamming)
        this.lowCreditNotified.add(userId);
        runInBackground(
          this.mailService.sendLowCreditsEmail(user.email, user.name, result),
          'mail.sendLowCreditsEmail',
          { logger: this.logger },
        );
      }
    }

    return result;
  }

  async addCredits(
    userId: string,
    amount: number,
    type: CreditTransactionType,
    description?: string,
    metadata?: Record<string, unknown>,
  ): Promise<number> {
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { credits: { increment: amount } },
        select: { credits: true },
      });

      await tx.creditTransaction.create({
        data: {
          userId,
          amount,
          type,
          description: description ?? `Added ${amount} credits`,
          metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
        },
      });

      return user.credits;
    });

    this.logger.log(
      `Added ${amount} credits (${type}) to user ${userId}. New balance: ${result}`,
    );
    return result;
  }

  /**
   * Transfer credits from one user to another atomically.
   * Does not affect totalCreditsUsed or trigger low-credit emails.
   */
  async transferCredits(
    fromUserId: string,
    toUserId: string,
    amount: number,
    description?: string,
    metadata?: Record<string, unknown>,
  ): Promise<{ fromBalance: number; toBalance: number }> {
    const result = await this.prisma.$transaction(async (tx) => {
      const fromUser = await tx.user.findUnique({
        where: { id: fromUserId },
        select: { credits: true },
      });
      if (!fromUser) throw new ForbiddenException('Source user not found');
      if (fromUser.credits < amount) {
        throw new ForbiddenException(
          `Insufficient credits. Available: ${fromUser.credits}, required: ${amount}`,
        );
      }

      const updatedFrom = await tx.user.update({
        where: { id: fromUserId },
        data: { credits: { decrement: amount } },
        select: { credits: true },
      });

      const updatedTo = await tx.user.update({
        where: { id: toUserId },
        data: { credits: { increment: amount } },
        select: { credits: true },
      });

      const desc = description ?? `Transferred ${amount} credits`;
      const meta = metadata ? (metadata as Prisma.InputJsonValue) : undefined;

      await tx.creditTransaction.createMany({
        data: [
          {
            userId: fromUserId,
            amount: -amount,
            type: CreditTransactionType.ADMIN_ADJUSTMENT,
            description: desc,
            metadata: meta,
          },
          {
            userId: toUserId,
            amount,
            type: CreditTransactionType.ADMIN_ADJUSTMENT,
            description: desc,
            metadata: meta,
          },
        ],
      });

      return { fromBalance: updatedFrom.credits, toBalance: updatedTo.credits };
    });

    this.logger.log(
      `Transferred ${amount} credits from ${fromUserId} to ${toUserId}. Balances: ${result.fromBalance} / ${result.toBalance}`,
    );
    return result;
  }

  async resetCredits(
    userId: string,
    creditsPerPeriod: number,
  ): Promise<number> {
    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { credits: creditsPerPeriod },
        select: { credits: true },
      });

      await tx.creditTransaction.create({
        data: {
          userId,
          amount: creditsPerPeriod,
          type: CreditTransactionType.SUBSCRIPTION_RESET,
          description: `Monthly credit reset to ${creditsPerPeriod}`,
        },
      });

      return user.credits;
    });

    this.logger.log(`Reset credits for user ${userId} to ${creditsPerPeriod}`);
    return result;
  }

  async getTransactionHistory(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      this.prisma.creditTransaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.creditTransaction.count({ where: { userId } }),
    ]);

    return {
      transactions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
