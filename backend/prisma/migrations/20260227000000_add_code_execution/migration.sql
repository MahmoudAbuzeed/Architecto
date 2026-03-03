-- CreateEnum (20260227200000_repair_code_execution_tables may already have it)
DO $$ BEGIN
  CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER', 'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'COMPILATION_ERROR');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AlterTable: InterviewQuestion - add coding fields
-- 20260226190000_repair_code_execution_columns may have already added these
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "isCodingQuestion" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "starterCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "solutionCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "functionSignature" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "constraints" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "examples" JSONB;

-- AlterTable: InterviewLeaderboard - add coding metrics
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "problemsSolved" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable: TestCase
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

-- CreateTable: CodeSubmission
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
CREATE INDEX IF NOT EXISTS "InterviewQuestion_isCodingQuestion_isActive_idx" ON "InterviewQuestion"("isCodingQuestion", "isActive");
CREATE INDEX IF NOT EXISTS "CodeSubmission_userId_questionId_createdAt_idx" ON "CodeSubmission"("userId", "questionId", "createdAt");
CREATE INDEX IF NOT EXISTS "CodeSubmission_userId_status_idx" ON "CodeSubmission"("userId", "status");

-- AddForeignKey (idempotent via DO blocks)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TestCase_questionId_fkey') THEN
    ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CodeSubmission_userId_fkey') THEN
    ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CodeSubmission_questionId_fkey') THEN
    ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CodeSubmission_sessionId_fkey') THEN
    ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
