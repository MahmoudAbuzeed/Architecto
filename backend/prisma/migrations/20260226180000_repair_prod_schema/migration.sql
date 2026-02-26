-- Repair: Production DB was baselined without running migration SQL.
-- This adds missing columns that cause 500s on learn/interview endpoints.
-- Safe to run: uses IF NOT EXISTS / IF EXISTS where supported.

-- Create LearnCategory enum if it doesn't exist
DO $$ BEGIN
  CREATE TYPE "LearnCategory" AS ENUM ('SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Create LearnerLevel enum if it doesn't exist
DO $$ BEGIN
  CREATE TYPE "LearnerLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- LearnerProfile: add category column
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "category" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';

-- LearnerProfile: fix unique constraint
ALTER TABLE "LearnerProfile" DROP CONSTRAINT IF EXISTS "LearnerProfile_userId_key";
DROP INDEX IF EXISTS "LearnerProfile_userId_key";
DROP INDEX IF EXISTS "LearnerProfile_userId_category_key";
CREATE UNIQUE INDEX IF NOT EXISTS "LearnerProfile_userId_category_key" ON "LearnerProfile"("userId", "category");

-- InterviewQuestion: add interviewCategory
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "interviewCategory" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';
CREATE INDEX IF NOT EXISTS "InterviewQuestion_interviewCategory_isActive_idx" ON "InterviewQuestion"("interviewCategory", "isActive");

-- InterviewResult: add interviewCategory
ALTER TABLE "InterviewResult" ADD COLUMN IF NOT EXISTS "interviewCategory" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';
CREATE INDEX IF NOT EXISTS "InterviewResult_interviewCategory_idx" ON "InterviewResult"("interviewCategory");

-- InterviewLeaderboard: add interviewCategory and fix unique
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "interviewCategory" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "problemsSolved" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" DROP CONSTRAINT IF EXISTS "InterviewLeaderboard_userId_key";
DROP INDEX IF EXISTS "InterviewLeaderboard_userId_interviewCategory_key";
CREATE UNIQUE INDEX IF NOT EXISTS "InterviewLeaderboard_userId_interviewCategory_key" ON "InterviewLeaderboard"("userId", "interviewCategory");
CREATE INDEX IF NOT EXISTS "InterviewLeaderboard_interviewCategory_idx" ON "InterviewLeaderboard"("interviewCategory");

-- Team: add settings for learning path / hideInterview
ALTER TABLE "Team" ADD COLUMN IF NOT EXISTS "settings" JSONB;

-- LearnerProfile: add customTopicOrder
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "customTopicOrder" TEXT[] NOT NULL DEFAULT '{}';

-- LearnTopic: create table if missing (needed for learn mode)
CREATE TABLE IF NOT EXISTS "LearnTopic" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "category" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN',
  "level" "LearnerLevel" NOT NULL DEFAULT 'BEGINNER',
  "order" INTEGER NOT NULL DEFAULT 0,
  "estimatedMinutes" INTEGER NOT NULL DEFAULT 30,
  "learningObjectives" TEXT[],
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LearnTopic_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "LearnTopic_slug_key" ON "LearnTopic"("slug");
CREATE INDEX IF NOT EXISTS "LearnTopic_category_level_order_idx" ON "LearnTopic"("category", "level", "order");
CREATE INDEX IF NOT EXISTS "LearnTopic_category_isActive_idx" ON "LearnTopic"("category", "isActive");
