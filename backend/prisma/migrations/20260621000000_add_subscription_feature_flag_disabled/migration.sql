-- Kill-switch for payments while we migrate off Lemon Squeezy to a trusted
-- payout provider (unreceived payouts Apr–Jun 2026). Seeds the `subscription`
-- feature flag in the DISABLED state. The seed upsert never overwrites
-- `enabled` on existing rows, so this migration is the authoritative one-time
-- baseline on environments where the flag does not yet exist. Ongoing toggles
-- happen through the admin Feature Flags UI.
--
-- Idempotent: ON CONFLICT keeps any value an admin has already set.

INSERT INTO "FeatureFlag" ("id", "key", "label", "description", "enabled", "category", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'subscription',
  'Payments & Subscriptions',
  'Controls checkout, top-ups, and the pricing page (Lemon Squeezy)',
  false,
  'features',
  NOW(),
  NOW()
)
ON CONFLICT ("key") DO NOTHING;
