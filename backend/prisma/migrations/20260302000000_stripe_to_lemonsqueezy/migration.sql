-- Migrate Subscription from Stripe to Lemon Squeezy (idempotent)

-- Rename stripeSubscriptionId -> lemonSqueezySubscriptionId if not already done
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Subscription' AND column_name = 'stripeSubscriptionId') THEN
    ALTER TABLE "Subscription" RENAME COLUMN "stripeSubscriptionId" TO "lemonSqueezySubscriptionId";
  END IF;
END $$;

-- Rename stripeCustomerId -> lemonSqueezyCustomerId if not already done
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Subscription' AND column_name = 'stripeCustomerId') THEN
    ALTER TABLE "Subscription" RENAME COLUMN "stripeCustomerId" TO "lemonSqueezyCustomerId";
  END IF;
END $$;

-- Rename unique index if old name still exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'Subscription_stripeSubscriptionId_key') THEN
    ALTER INDEX "Subscription_stripeSubscriptionId_key" RENAME TO "Subscription_lemonSqueezySubscriptionId_key";
  END IF;
END $$;

-- Add lemonSqueezyOrderId column if not present
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "lemonSqueezyOrderId" TEXT;

-- Create BillingCycle enum if not present
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'BillingCycle') THEN
    CREATE TYPE "BillingCycle" AS ENUM ('MONTHLY', 'ANNUAL');
  END IF;
END $$;

-- Add billingCycle column if not present
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "billingCycle" "BillingCycle" NOT NULL DEFAULT 'MONTHLY';
