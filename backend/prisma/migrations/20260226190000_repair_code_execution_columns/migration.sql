-- Add code execution columns (InterviewQuestion, InterviewLeaderboard) if missing.
-- Rename Subscription columns (LemonSqueezy -> Stripe) if old names exist.
-- Safe to run: uses IF NOT EXISTS / conditional logic.
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "isCodingQuestion" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "starterCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "solutionCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "functionSignature" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "constraints" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "examples" JSONB;
CREATE INDEX IF NOT EXISTS "InterviewQuestion_isCodingQuestion_isActive_idx" ON "InterviewQuestion"("isCodingQuestion", "isActive");

ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "problemsSolved" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- Subscription: rename LemonSqueezy columns to Stripe (if old names exist)
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='Subscription' AND column_name='lemonSqueezySubscriptionId') THEN
    ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezySubscriptionId" TO "stripeSubscriptionId";
  END IF;
END $$;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='Subscription' AND column_name='lemonSqueezyCustomerId') THEN
    ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezyCustomerId" TO "stripeCustomerId";
  END IF;
END $$;
ALTER INDEX IF EXISTS "Subscription_lemonSqueezySubscriptionId_key" RENAME TO "Subscription_stripeSubscriptionId_key";
