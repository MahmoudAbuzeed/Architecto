-- RenameColumns: Lemon Squeezy -> Stripe
ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezySubscriptionId" TO "stripeSubscriptionId";
ALTER TABLE "Subscription" RENAME COLUMN "lemonSqueezyCustomerId" TO "stripeCustomerId";

-- Rename unique index (Prisma auto-creates: Subscription_lemonSqueezySubscriptionId_key)
ALTER INDEX IF EXISTS "Subscription_lemonSqueezySubscriptionId_key"
  RENAME TO "Subscription_stripeSubscriptionId_key";
