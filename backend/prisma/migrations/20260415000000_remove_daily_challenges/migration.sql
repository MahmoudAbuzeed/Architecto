-- Remove Daily Challenge feature (cost savings: daily AI quiz generation)

-- Drop DailyChallengeAttempt first (depends on DailyChallenge)
DROP TABLE IF EXISTS "DailyChallengeAttempt" CASCADE;

-- Drop DailyChallenge
DROP TABLE IF EXISTS "DailyChallenge" CASCADE;

-- Remove the daily_challenges feature flag
DELETE FROM "FeatureFlag" WHERE key = 'daily_challenges';

-- Remove daily challenge achievements
DELETE FROM "Achievement" WHERE slug IN ('daily-first', 'daily-7');
