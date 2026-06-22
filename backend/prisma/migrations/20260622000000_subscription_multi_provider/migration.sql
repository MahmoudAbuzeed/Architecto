-- Multi-provider payments: generalize the Lemon-Squeezy-specific Subscription
-- columns to provider-agnostic ones and add a `provider` discriminator.
--
-- This migration ADDS a new enum column and RENAMES existing text columns; it
-- does NOT convert an existing column's type, so the DROP DEFAULT -> ALTER TYPE
-- -> SET DEFAULT dance (required for in-place enum casts) does not apply here.
-- All existing rows are Lemon Squeezy, covered by the column default.

-- 1. New provider enum.
CREATE TYPE "PaymentProvider" AS ENUM ('LEMON_SQUEEZY', 'STRIPE', 'PADDLE', 'PAYMOB');

-- 2. Add the discriminator column. Existing rows backfill to LEMON_SQUEEZY via
--    the default; the default stays so Prisma's app-level default matches.
ALTER TABLE "Subscription"
  ADD COLUMN "provider" "PaymentProvider" NOT NULL DEFAULT 'LEMON_SQUEEZY';

-- 3. Rename the LS-specific columns to provider-agnostic names (data preserved).
ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezySubscriptionId" TO "providerSubscriptionId";
ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezyCustomerId"     TO "providerCustomerId";
ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezyOrderId"        TO "providerOrderId";

-- 4. Belt-and-braces backfill (no NULLs expected — column added NOT NULL above).
UPDATE "Subscription" SET "provider" = 'LEMON_SQUEEZY' WHERE "provider" IS NULL;

-- 5. Swap uniqueness from the single LS column to a (provider, id) composite —
--    the same numeric id space can collide across providers.
DROP INDEX IF EXISTS "Subscription_lemonSqueezySubscriptionId_key";
CREATE UNIQUE INDEX "Subscription_provider_providerSubscriptionId_key"
  ON "Subscription" ("provider", "providerSubscriptionId");
