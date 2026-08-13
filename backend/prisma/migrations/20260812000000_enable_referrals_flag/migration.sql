-- Launch the referral program (7 days Pro for both sides, banked on lapse).
-- The full flow shipped flag-gated OFF; the flagged Navbar entries, /referrals
-- page, and signup referralCode handling all activate from this one flag.
--
-- The `AND "enabled" = false` guard keeps this idempotent and won't clobber an
-- admin who already toggled it via the Feature Flags UI. The seed upsert never
-- overwrites `enabled` on existing rows, which is why production requires this
-- migration rather than a seed change (same pattern as
-- 20260707120000_enable_interview_flag).
--
-- Anti-abuse referral guards stay ON (referral_require_verification,
-- referral_block_shared_identity).

UPDATE "FeatureFlag"
SET "enabled" = true, "updatedAt" = NOW()
WHERE "key" = 'referrals'
AND "enabled" = false;
