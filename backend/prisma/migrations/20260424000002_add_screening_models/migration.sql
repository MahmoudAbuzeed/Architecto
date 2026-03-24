-- CreateEnum
CREATE TYPE "ScreeningStatus" AS ENUM ('PENDING', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'SCORED', 'REVIEWED');

-- CreateTable
CREATE TABLE "InterviewBlueprint" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "industry" "Industry" NOT NULL,
    "role" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "focusAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "phases" JSONB NOT NULL,
    "scoringCriteria" JSONB,
    "redFlags" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InterviewBlueprint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CandidateScreening" (
    "id" TEXT NOT NULL,
    "blueprintId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "candidateName" TEXT NOT NULL,
    "candidateEmail" TEXT NOT NULL,
    "cvUrl" TEXT,
    "cvAnalysis" JSONB,
    "cvFitScore" DOUBLE PRECISION,
    "interviewToken" TEXT NOT NULL,
    "interviewData" JSONB,
    "status" "ScreeningStatus" NOT NULL DEFAULT 'PENDING',
    "overallScore" DOUBLE PRECISION,
    "report" JSONB,
    "recommendation" TEXT,
    "teamDecision" TEXT,
    "teamNotes" TEXT,
    "invitedAt" TIMESTAMP(3),
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidateScreening_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InterviewBlueprint_teamId_isActive_idx" ON "InterviewBlueprint"("teamId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "CandidateScreening_interviewToken_key" ON "CandidateScreening"("interviewToken");

-- CreateIndex
CREATE INDEX "CandidateScreening_teamId_status_idx" ON "CandidateScreening"("teamId", "status");

-- CreateIndex
CREATE INDEX "CandidateScreening_blueprintId_idx" ON "CandidateScreening"("blueprintId");

-- AddForeignKey
ALTER TABLE "InterviewBlueprint" ADD CONSTRAINT "InterviewBlueprint_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateScreening" ADD CONSTRAINT "CandidateScreening_blueprintId_fkey" FOREIGN KEY ("blueprintId") REFERENCES "InterviewBlueprint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateScreening" ADD CONSTRAINT "CandidateScreening_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
