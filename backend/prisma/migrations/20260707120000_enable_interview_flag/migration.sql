-- Re-open the Interview module (Interview Prep + Mock Interview) after the
-- launch-refocus disable (20260602000000). Both controllers are gated by
-- @RequireFeature('interview'), so flipping this one flag opens both flows.
--
-- The `AND "enabled" = false` guard keeps this idempotent and, importantly,
-- won't clobber an admin who has already toggled it on via the Feature Flags
-- UI. The seed upsert never overwrites `enabled` on existing rows, which is why
-- production requires this migration rather than a seed change.
--
-- Not touched: `leaderboard` stays disabled (its buttons hide behind the flag
-- on the frontend); `company_prep`, `teams`, etc. remain off.

UPDATE "FeatureFlag"
SET "enabled" = true, "updatedAt" = NOW()
WHERE "key" = 'interview'
AND "enabled" = false;
