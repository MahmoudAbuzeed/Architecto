-- ============================================================
-- Consolidation Baseline Migration
--
-- This is a one-time "catch-up" migration for databases that
-- were baselined or migrated via db push and missed earlier
-- idempotent changes. Every statement uses IF NOT EXISTS /
-- DO $$ ... $$ guards so it is safe to re-run.
--
-- After this migration, ALL future changes must go through
-- `prisma migrate dev --name <name>` on a feature branch.
-- Never use `prisma db push` or `prisma db execute` again.
-- ============================================================


-- ─── 1. User avatar ─────────────────────────────────────────
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "avatarUrl" TEXT;


-- ─── 2. Extended LearnCategory enum values ──────────────────
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DEVOPS' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'DEVOPS';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'FRONTEND' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'FRONTEND';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'BACKEND' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'BACKEND';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MOBILE' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'MOBILE';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'AI_ML' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'AI_ML';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SECURITY' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'SECURITY';
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATA_ENGINEERING' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'DATA_ENGINEERING';
  END IF;
END $$;


-- ─── 3. LearnerProfile gamification columns ─────────────────
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "currentStreak" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "longestStreak" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "lastActivityAt" TIMESTAMP(3);


-- ─── 4. Gamification tables ─────────────────────────────────
CREATE TABLE IF NOT EXISTS "LearnChallenge" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug TEXT UNIQUE NOT NULL,
  "topicSlug" TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'easy',
  "starterCode" JSONB NOT NULL DEFAULT '{}',
  "solutionCode" JSONB,
  hints TEXT[] NOT NULL DEFAULT '{}',
  "order" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnTestCase" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "challengeId" TEXT NOT NULL REFERENCES "LearnChallenge"(id) ON DELETE CASCADE,
  input TEXT NOT NULL,
  "expectedOutput" TEXT NOT NULL,
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "order" INTEGER NOT NULL DEFAULT 0,
  explanation TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnChallengeSubmission" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "challengeId" TEXT NOT NULL REFERENCES "LearnChallenge"(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  "testCasesPassed" INTEGER NOT NULL DEFAULT 0,
  "totalTestCases" INTEGER NOT NULL DEFAULT 0,
  results JSONB,
  "isSubmission" BOOLEAN NOT NULL DEFAULT false,
  "xpAwarded" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnQuiz" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "topicSlug" TEXT NOT NULL,
  phase INTEGER NOT NULL DEFAULT 2,
  "order" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnQuizQuestion" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "quizId" TEXT NOT NULL REFERENCES "LearnQuiz"(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'MCQ',
  options JSONB NOT NULL DEFAULT '[]',
  "correctAnswer" TEXT NOT NULL,
  explanation TEXT NOT NULL,
  "codeSnippet" TEXT,
  "order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "LearnQuizAttempt" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "quizId" TEXT NOT NULL REFERENCES "LearnQuiz"(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '{}',
  score INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  "xpAwarded" INTEGER NOT NULL DEFAULT 0,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "TopicMastery" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "topicSlug" TEXT NOT NULL,
  "masteryLevel" TEXT NOT NULL DEFAULT 'LEARNED',
  "easeFactor" DOUBLE PRECISION NOT NULL DEFAULT 2.5,
  interval INTEGER NOT NULL DEFAULT 1,
  "reviewCount" INTEGER NOT NULL DEFAULT 0,
  "correctCount" INTEGER NOT NULL DEFAULT 0,
  "lastReviewedAt" TIMESTAMP(3),
  "nextReviewAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", "topicSlug")
);

CREATE TABLE IF NOT EXISTS "LearnLeaderboard" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'SYSTEM_DESIGN',
  "totalXp" INTEGER NOT NULL DEFAULT 0,
  "topicsCompleted" INTEGER NOT NULL DEFAULT 0,
  "challengesSolved" INTEGER NOT NULL DEFAULT 0,
  "quizAccuracy" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "quizAttempts" INTEGER NOT NULL DEFAULT 0,
  "quizCorrect" INTEGER NOT NULL DEFAULT 0,
  "currentStreak" INTEGER NOT NULL DEFAULT 0,
  "longestStreak" INTEGER NOT NULL DEFAULT 0,
  "reviewsMastered" INTEGER NOT NULL DEFAULT 0,
  "lastActivityAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", category)
);

CREATE TABLE IF NOT EXISTS "Achievement" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Trophy',
  category TEXT NOT NULL DEFAULT 'LEARNING',
  "xpReward" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "AchievementUnlock" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "achievementId" TEXT NOT NULL REFERENCES "Achievement"(id) ON DELETE CASCADE,
  "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", "achievementId")
);

CREATE TABLE IF NOT EXISTS "DailyChallenge" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  date TEXT UNIQUE NOT NULL,
  "challengeId" TEXT NOT NULL REFERENCES "LearnChallenge"(id),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ─── 5. Interview / code execution columns ──────────────────
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "isCodingQuestion" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "starterCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "solutionCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "functionSignature" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "constraints" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "examples" JSONB;
CREATE INDEX IF NOT EXISTS "InterviewQuestion_isCodingQuestion_isActive_idx" ON "InterviewQuestion"("isCodingQuestion", "isActive");
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "problemsSolved" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0;


-- ─── 6. TestCase and CodeSubmission tables ───────────────────
DO $$ BEGIN
  CREATE TYPE "SubmissionStatus" AS ENUM (
    'PENDING', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER',
    'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'COMPILATION_ERROR'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "TestCase" (
  "id" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "input" TEXT NOT NULL,
  "expectedOutput" TEXT NOT NULL,
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "order" INTEGER NOT NULL DEFAULT 0,
  "explanation" TEXT,
  "timeLimit" INTEGER NOT NULL DEFAULT 5000,
  "memoryLimit" INTEGER NOT NULL DEFAULT 256,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TestCase_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "CodeSubmission" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "sessionId" TEXT,
  "language" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING',
  "testCasesPassed" INTEGER NOT NULL DEFAULT 0,
  "totalTestCases" INTEGER NOT NULL DEFAULT 0,
  "results" JSONB,
  "runtime" INTEGER,
  "memory" INTEGER,
  "isSubmission" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CodeSubmission_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "TestCase_questionId_isHidden_order_idx" ON "TestCase"("questionId", "isHidden", "order");
CREATE INDEX IF NOT EXISTS "CodeSubmission_userId_questionId_createdAt_idx" ON "CodeSubmission"("userId", "questionId", "createdAt");
CREATE INDEX IF NOT EXISTS "CodeSubmission_userId_status_idx" ON "CodeSubmission"("userId", "status");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TestCase_questionId_fkey') THEN
    ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_questionId_fkey"
      FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CodeSubmission_userId_fkey') THEN
    ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CodeSubmission_questionId_fkey') THEN
    ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_questionId_fkey"
      FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CodeSubmission_sessionId_fkey') THEN
    ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_sessionId_fkey"
      FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;


-- ─── 7. Fix LearnChallengeSubmission.status column type ─────
-- Ensures status column is the SubmissionStatus enum, not TEXT.
-- Must drop the text DEFAULT before the cast, then re-set it as enum.
DO $$
DECLARE
  col_type text;
BEGIN
  SELECT data_type INTO col_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'LearnChallengeSubmission'
    AND column_name = 'status';
  IF col_type = 'text' THEN
    ALTER TABLE "LearnChallengeSubmission"
      ALTER COLUMN "status" DROP DEFAULT;
    ALTER TABLE "LearnChallengeSubmission"
      ALTER COLUMN "status" TYPE "SubmissionStatus"
      USING ("status"::text::"SubmissionStatus");
    ALTER TABLE "LearnChallengeSubmission"
      ALTER COLUMN "status" SET DEFAULT 'PENDING'::"SubmissionStatus";
  END IF;
END $$;


-- ─── 8. Subscription columns: final state = lemonSqueezy* ───
-- Correct any DB where repair_code_execution_columns was run
-- last and renamed them back to stripe*.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='Subscription' AND column_name='stripeSubscriptionId') THEN
    ALTER TABLE "Subscription" RENAME COLUMN "stripeSubscriptionId" TO "lemonSqueezySubscriptionId";
  END IF;
END $$;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='Subscription' AND column_name='stripeCustomerId') THEN
    ALTER TABLE "Subscription" RENAME COLUMN "stripeCustomerId" TO "lemonSqueezyCustomerId";
  END IF;
END $$;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'Subscription_stripeSubscriptionId_key') THEN
    ALTER INDEX "Subscription_stripeSubscriptionId_key" RENAME TO "Subscription_lemonSqueezySubscriptionId_key";
  END IF;
END $$;

-- Ensure lemonSqueezyOrderId and BillingCycle exist
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "lemonSqueezyOrderId" TEXT;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'BillingCycle') THEN
    CREATE TYPE "BillingCycle" AS ENUM ('MONTHLY', 'ANNUAL');
  END IF;
END $$;
ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "billingCycle" "BillingCycle" NOT NULL DEFAULT 'MONTHLY';
