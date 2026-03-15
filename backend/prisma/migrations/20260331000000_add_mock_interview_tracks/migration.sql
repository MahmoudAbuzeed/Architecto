-- CreateEnum
CREATE TYPE "MockInterviewRole" AS ENUM (
  'FRONTEND_ENGINEER',
  'BACKEND_ENGINEER',
  'FULLSTACK_ENGINEER',
  'MOBILE_ENGINEER',
  'DEVOPS_ENGINEER',
  'SRE',
  'PLATFORM_ENGINEER',
  'CLOUD_ENGINEER',
  'DATA_ENGINEER',
  'ML_AI_ENGINEER',
  'SECURITY_ENGINEER',
  'QA_SDET',
  'ENGINEERING_MANAGER',
  'TEAM_LEAD',
  'VP_ENGINEERING',
  'CTO',
  'DIRECTOR_ENGINEERING',
  'PRODUCT_OWNER',
  'PRODUCT_MANAGER',
  'SCRUM_MASTER',
  'AGILE_COACH',
  'PROJECT_MANAGER',
  'UI_DESIGNER',
  'UX_DESIGNER',
  'UX_RESEARCHER',
  'DESIGN_LEAD'
);

-- CreateEnum
CREATE TYPE "MockInterviewLevel" AS ENUM (
  'JUNIOR',
  'MID_LEVEL',
  'SENIOR',
  'STAFF',
  'LEAD',
  'DIRECTOR'
);

-- CreateEnum
CREATE TYPE "MockInterviewPhaseType" AS ENUM (
  'BEHAVIORAL',
  'TECHNICAL_DEEP_DIVE',
  'SYSTEM_DESIGN',
  'CODING',
  'ARCHITECTURE_REVIEW',
  'LEADERSHIP',
  'CASE_STUDY',
  'STRATEGY',
  'PROCESS_METHODOLOGY',
  'STAKEHOLDER_SCENARIO',
  'PORTFOLIO_REVIEW'
);

-- CreateEnum
CREATE TYPE "MockInterviewStatus" AS ENUM (
  'IN_PROGRESS',
  'COMPLETED',
  'ABANDONED'
);

-- CreateTable
CREATE TABLE "MockInterview" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "role" "MockInterviewRole" NOT NULL,
  "level" "MockInterviewLevel" NOT NULL,
  "status" "MockInterviewStatus" NOT NULL DEFAULT 'IN_PROGRESS',
  "attemptNumber" INTEGER NOT NULL DEFAULT 1,
  "currentPhase" INTEGER NOT NULL DEFAULT 1,
  "overallScore" DOUBLE PRECISION,
  "overallFeedback" JSONB,
  "topicsUsed" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "language" TEXT NOT NULL DEFAULT 'en',
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "MockInterview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MockInterviewPhase" (
  "id" TEXT NOT NULL,
  "mockInterviewId" TEXT NOT NULL,
  "phaseType" "MockInterviewPhaseType" NOT NULL,
  "phaseOrder" INTEGER NOT NULL,
  "title" TEXT,
  "topicFocus" TEXT,
  "durationMinutes" INTEGER NOT NULL DEFAULT 15,
  "sessionId" TEXT,
  "status" "MockInterviewStatus" NOT NULL DEFAULT 'IN_PROGRESS',
  "score" DOUBLE PRECISION,
  "feedback" JSONB,
  "strengths" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "improvements" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "durationSeconds" INTEGER,
  "startedAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "MockInterviewPhase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MockInterview_userId_role_level_idx" ON "MockInterview"("userId", "role", "level");

-- CreateIndex
CREATE INDEX "MockInterview_userId_createdAt_idx" ON "MockInterview"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MockInterviewPhase_sessionId_key" ON "MockInterviewPhase"("sessionId");

-- CreateIndex
CREATE INDEX "MockInterviewPhase_mockInterviewId_phaseOrder_idx" ON "MockInterviewPhase"("mockInterviewId", "phaseOrder");

-- AddForeignKey
ALTER TABLE "MockInterview" ADD CONSTRAINT "MockInterview_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MockInterviewPhase" ADD CONSTRAINT "MockInterviewPhase_mockInterviewId_fkey"
  FOREIGN KEY ("mockInterviewId") REFERENCES "MockInterview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MockInterviewPhase" ADD CONSTRAINT "MockInterviewPhase_sessionId_fkey"
  FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
