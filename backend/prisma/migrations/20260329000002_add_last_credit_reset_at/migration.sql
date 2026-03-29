-- AlterTable: Add lastCreditResetAt for monthly credit renewal tracking (annual subs)
ALTER TABLE "Subscription" ADD COLUMN "lastCreditResetAt" TIMESTAMP(3);

-- Backfill existing subscriptions: set lastCreditResetAt to currentPeriodStart
UPDATE "Subscription" SET "lastCreditResetAt" = "currentPeriodStart";
