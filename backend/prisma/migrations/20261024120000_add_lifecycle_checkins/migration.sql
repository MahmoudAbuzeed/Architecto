-- Founder check-in emails (lifecycle). Two one-time stamps so each email goes
-- out at most once per user, ever:
--   activationCheckinSentAt  "you signed up but never started" (≥3 days, no session/rep)
--   winbackCheckinSentAt     "you used it, then went quiet"   (≥14 days idle)
-- See backend/src/lifecycle/.
ALTER TABLE "User" ADD COLUMN "activationCheckinSentAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "winbackCheckinSentAt" TIMESTAMP(3);

-- Kill-switch for the cron, fail-closed (isExplicitlyEnabled). Ships OFF so the
-- copy can be previewed from Admin → Users → cohort → "Email me a preview"
-- before any customer receives one. Flip it in Admin → Feature Flags.
INSERT INTO "FeatureFlag" ("id", "key", "label", "description", "enabled", "category", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'lifecycle_checkins',
  'Founder Check-in Emails',
  'Hourly cron emails dormant users (never started after 3d; went quiet after 14d) a plain, reply-able note from the founder. One email per user per cohort, ever.',
  false,
  'features',
  NOW(),
  NOW()
)
ON CONFLICT ("key") DO NOTHING;
