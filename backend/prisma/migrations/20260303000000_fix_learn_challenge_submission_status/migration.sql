-- Ensure SubmissionStatus enum exists (idempotent)
DO $$
BEGIN
  CREATE TYPE "SubmissionStatus" AS ENUM (
    'PENDING', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER',
    'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'COMPILATION_ERROR'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Fix LearnChallengeSubmission.status only if still TEXT (idempotent).
-- Must drop DEFAULT first; PostgreSQL cannot auto-cast a text DEFAULT to the enum.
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
    ALTER TABLE "LearnChallengeSubmission" ALTER COLUMN "status" DROP DEFAULT;
    ALTER TABLE "LearnChallengeSubmission"
      ALTER COLUMN "status" TYPE "SubmissionStatus"
      USING ("status"::text::"SubmissionStatus");
    ALTER TABLE "LearnChallengeSubmission" ALTER COLUMN "status" SET DEFAULT 'PENDING';
  END IF;
END $$;
