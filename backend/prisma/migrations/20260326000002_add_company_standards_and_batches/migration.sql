-- Step 1: Create CompanyStandards table
CREATE TABLE "CompanyStandards" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "companyName" TEXT,
    "companyDescription" TEXT,
    "cultureValues" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "techStack" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "mustHaveSkills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "niceToHaveSkills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "experienceRange" TEXT,
    "educationPreference" TEXT,
    "workStyle" TEXT,
    "customCriteria" JSONB,
    "aiGenerated" BOOLEAN NOT NULL DEFAULT false,
    "questionnaireData" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyStandards_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CompanyStandards_teamId_key" ON "CompanyStandards"("teamId");

ALTER TABLE "CompanyStandards"
  ADD CONSTRAINT "CompanyStandards_teamId_fkey"
  FOREIGN KEY ("teamId") REFERENCES "Team"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 2: Create BatchStatus enum
CREATE TYPE "BatchStatus" AS ENUM ('DRAFT', 'CV_REVIEW', 'INTERVIEWING', 'EVALUATING', 'COMPLETED');

-- Step 3: Create ScreeningBatch table
CREATE TABLE "ScreeningBatch" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "blueprintId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "BatchStatus" NOT NULL DEFAULT 'DRAFT',
    "deadline" TIMESTAMP(3),
    "evaluatedAt" TIMESTAMP(3),
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScreeningBatch_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ScreeningBatch_teamId_status_idx" ON "ScreeningBatch"("teamId", "status");
CREATE INDEX "ScreeningBatch_blueprintId_idx" ON "ScreeningBatch"("blueprintId");

ALTER TABLE "ScreeningBatch"
  ADD CONSTRAINT "ScreeningBatch_teamId_fkey"
  FOREIGN KEY ("teamId") REFERENCES "Team"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ScreeningBatch"
  ADD CONSTRAINT "ScreeningBatch_blueprintId_fkey"
  FOREIGN KEY ("blueprintId") REFERENCES "InterviewBlueprint"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 4: Add batchId to CandidateScreening (nullable FK)
ALTER TABLE "CandidateScreening" ADD COLUMN "batchId" TEXT;

CREATE INDEX "CandidateScreening_batchId_idx" ON "CandidateScreening"("batchId");

ALTER TABLE "CandidateScreening"
  ADD CONSTRAINT "CandidateScreening_batchId_fkey"
  FOREIGN KEY ("batchId") REFERENCES "ScreeningBatch"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
