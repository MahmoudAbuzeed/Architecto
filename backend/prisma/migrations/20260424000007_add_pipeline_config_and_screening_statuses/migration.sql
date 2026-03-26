-- Step 1: Expand ScreeningStatus enum (DROP DEFAULT → ALTER TYPE → SET DEFAULT)
ALTER TABLE "CandidateScreening" ALTER COLUMN "status" DROP DEFAULT;

CREATE TYPE "ScreeningStatus_new" AS ENUM (
  'PENDING', 'CV_SCREENING', 'CV_REJECTED', 'INVITED', 'IN_PROGRESS',
  'COMPLETED', 'SCORED', 'PASSED', 'REJECTED', 'HUMAN_REVIEW', 'REVIEWED', 'HIRED'
);

ALTER TABLE "CandidateScreening"
  ALTER COLUMN "status" TYPE "ScreeningStatus_new"
  USING "status"::text::"ScreeningStatus_new";

DROP TYPE "ScreeningStatus";
ALTER TYPE "ScreeningStatus_new" RENAME TO "ScreeningStatus";

ALTER TABLE "CandidateScreening"
  ALTER COLUMN "status" SET DEFAULT 'PENDING'::"ScreeningStatus";

-- Step 2: Create PipelineConfig table
CREATE TABLE "PipelineConfig" (
    "id" TEXT NOT NULL,
    "blueprintId" TEXT NOT NULL,
    "cvScoreThreshold" DOUBLE PRECISION NOT NULL DEFAULT 60,
    "interviewScoreThreshold" DOUBLE PRECISION NOT NULL DEFAULT 70,
    "autoInvite" BOOLEAN NOT NULL DEFAULT false,
    "autoScore" BOOLEAN NOT NULL DEFAULT false,
    "autoRejectBelowCv" BOOLEAN NOT NULL DEFAULT false,
    "autoRejectBelowInterview" BOOLEAN NOT NULL DEFAULT false,
    "reminderEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PipelineConfig_pkey" PRIMARY KEY ("id")
);

-- Step 3: Unique constraint + FK with CASCADE
CREATE UNIQUE INDEX "PipelineConfig_blueprintId_key" ON "PipelineConfig"("blueprintId");

ALTER TABLE "PipelineConfig"
  ADD CONSTRAINT "PipelineConfig_blueprintId_fkey"
  FOREIGN KEY ("blueprintId") REFERENCES "InterviewBlueprint"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
