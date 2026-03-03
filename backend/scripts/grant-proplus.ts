#!/usr/bin/env ts-node
/**
 * Grant Pro+ subscription to a user by ID.
 * Usage: npx ts-node scripts/grant-proplus.ts <userId>
 * Or:    npm run script:grant-proplus -- <userId>
 *
 * Uses DATABASE_URL from .env (or environment).
 */
import { PrismaClient } from '@prisma/client';
import { getPlanBySlug } from '../src/subscription/plans.config';

const prisma = new PrismaClient();

const PRO_PLUS_SLUG = 'pro-plus';

async function main() {
  const userId = process.argv[2];
  if (!userId) {
    console.error('Usage: npx ts-node scripts/grant-proplus.ts <userId>');
    process.exit(1);
  }

  const plan = getPlanBySlug(PRO_PLUS_SLUG);
  if (!plan) {
    console.error(`Plan "${PRO_PLUS_SLUG}" not found in plans.config`);
    process.exit(1);
  }

  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const lsSubscriptionId = `manual-proplus-${userId}`;
  const lsCustomerId = `manual-cust-${userId}`;

  const subscription = await prisma.subscription.upsert({
    where: { userId },
    create: {
      userId,
      planSlug: PRO_PLUS_SLUG,
      status: 'ACTIVE',
      lemonSqueezySubscriptionId: lsSubscriptionId,
      lemonSqueezyCustomerId: lsCustomerId,
      billingCycle: 'MONTHLY',
      creditsPerPeriod: plan.credits,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
    },
    update: {
      planSlug: PRO_PLUS_SLUG,
      status: 'ACTIVE',
      creditsPerPeriod: plan.credits,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      cancelledAt: null,
    },
  });

  console.log(`Pro+ granted for user ${userId}`);
  console.log(`  Subscription id: ${subscription.id}`);
  console.log(`  Credits/period: ${subscription.creditsPerPeriod}`);
  console.log(`  Period: ${subscription.currentPeriodStart.toISOString().slice(0, 10)} → ${subscription.currentPeriodEnd.toISOString().slice(0, 10)}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
