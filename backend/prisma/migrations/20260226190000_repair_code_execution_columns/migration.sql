-- Add code execution columns (InterviewQuestion, InterviewLeaderboard) if missing.
-- Safe to run: uses IF NOT EXISTS.
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "isCodingQuestion" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "starterCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "solutionCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "functionSignature" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "constraints" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN IF NOT EXISTS "examples" JSONB;
CREATE INDEX IF NOT EXISTS "InterviewQuestion_isCodingQuestion_isActive_idx" ON "InterviewQuestion"("isCodingQuestion", "isActive");

ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "problemsSolved" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" ADD COLUMN IF NOT EXISTS "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0;
