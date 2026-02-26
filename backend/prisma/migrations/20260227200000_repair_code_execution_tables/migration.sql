-- Repair: Create TestCase and CodeSubmission tables if missing.
-- Production may have had 20260227000000 baselined without running.
-- Safe to run: uses IF NOT EXISTS.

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

-- Add foreign keys only if they don't exist (PostgreSQL doesn't have IF NOT EXISTS for constraints, so we use DO block)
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
