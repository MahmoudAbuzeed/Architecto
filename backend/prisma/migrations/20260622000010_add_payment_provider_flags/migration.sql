-- Per-provider payment toggles for multi-provider checkout (Lemon Squeezy,
-- Stripe, Paddle, Paymob). A provider is usable only when BOTH the master
-- `subscription` flag AND its own flag here are enabled. All seeded DISABLED;
-- ongoing toggles happen through the admin Feature Flags UI.
--
-- Idempotent: ON CONFLICT keeps any value an admin has already set.

INSERT INTO "FeatureFlag" ("id", "key", "label", "description", "enabled", "category", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'payment_lemonsqueezy', 'Lemon Squeezy Payments', 'Allow checkout via Lemon Squeezy', false, 'payments', NOW(), NOW()),
  (gen_random_uuid(), 'payment_stripe', 'Stripe Payments', 'Allow checkout via Stripe', false, 'payments', NOW(), NOW()),
  (gen_random_uuid(), 'payment_paddle', 'Paddle Payments', 'Allow checkout via Paddle', false, 'payments', NOW(), NOW()),
  (gen_random_uuid(), 'payment_paymob', 'Paymob Payments', 'Allow checkout via Paymob (one-time, EGP)', false, 'payments', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;
