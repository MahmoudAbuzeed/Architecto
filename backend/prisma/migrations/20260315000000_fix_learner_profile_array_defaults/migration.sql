-- Fix LearnerProfile array columns: ensure NOT NULL with empty-array defaults
-- This prevents null constraint violations when creating profiles for new categories

-- Set default on customTopicOrder (already NOT NULL)
ALTER TABLE "LearnerProfile" ALTER COLUMN "customTopicOrder" SET DEFAULT ARRAY[]::TEXT[];

-- Backfill any existing null completedTopics rows
UPDATE "LearnerProfile" SET "completedTopics" = ARRAY[]::TEXT[] WHERE "completedTopics" IS NULL;

-- Ensure completedTopics is also NOT NULL with default
ALTER TABLE "LearnerProfile" ALTER COLUMN "completedTopics" SET NOT NULL;
ALTER TABLE "LearnerProfile" ALTER COLUMN "completedTopics" SET DEFAULT ARRAY[]::TEXT[];
