-- The `subscription` flag is the MASTER payments switch now that checkout
-- supports multiple providers (Lemon Squeezy, Stripe, Paddle, Paymob). Its old
-- description called out Lemon Squeezy specifically, which is misleading — the
-- per-provider `payment_*` flags choose the processor. Update the copy shown in
-- the admin Feature Flags UI. Idempotent (safe to re-run).
UPDATE "FeatureFlag"
SET "description" = 'Master payments switch — gates the pricing page, checkout, and top-ups. Also enable a provider under Payments.',
    "updatedAt" = NOW()
WHERE "key" = 'subscription';
