-- Launch refocus: specialize the product on the "Learn + AI Design" flagship.
-- Disable every non-flagship feature on existing databases. This is a one-time
-- baseline; ongoing toggles happen through the admin Feature Flags UI (which is
-- why the seed upsert never overwrites `enabled` on existing rows).
--
-- Kept enabled (intentionally NOT touched here): learn, gallery, templates,
-- career_paths, daily_challenges, certificates, voice_input, voice_listen.
-- Design has no flag and is always on. The standalone leaderboard is disabled
-- because it is interview-powered (Learn keeps its own gamification leaderboard).

UPDATE "FeatureFlag"
SET "enabled" = false, "updatedAt" = NOW()
WHERE "key" IN (
  'interview',
  'company_prep',
  'teams',
  'whiteboard',
  'candidate_screening',
  'kpi_dashboard',
  'referrals',
  'analyze',
  'enterprise_dashboard',
  'leaderboard'
)
AND "enabled" = true;
