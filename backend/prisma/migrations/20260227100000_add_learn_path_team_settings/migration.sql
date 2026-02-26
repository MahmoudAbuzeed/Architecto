-- Add customTopicOrder to LearnerProfile for individual custom learning paths
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "customTopicOrder" TEXT[] NOT NULL DEFAULT '{}';

-- Add settings JSON field to Team for team-level config (hideInterview, learningPath, etc.)
ALTER TABLE "Team" ADD COLUMN IF NOT EXISTS "settings" JSONB;
