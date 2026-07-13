-- Referral reward switched from credits → free Pro-days.
-- Both new columns are NOT NULL with an explicit default so existing rows backfill safely.

-- Pro-days earned but not yet applied (recipient already had an active paid sub).
-- An hourly cron activates these once the user drops back to free.
ALTER TABLE "User" ADD COLUMN "bankedProReferralDays" INTEGER NOT NULL DEFAULT 0;

-- Days of free Pro granted to each side when a ReferralReward is GRANTED.
-- Legacy rows keep their old credit amounts in referrerAmount/referredAmount and
-- get 0 days (they were paid out as credits under the old model, if at all).
ALTER TABLE "ReferralReward" ADD COLUMN "referrerDays" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ReferralReward" ADD COLUMN "referredDays" INTEGER NOT NULL DEFAULT 0;
