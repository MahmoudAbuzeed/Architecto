-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER', 'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'COMPILATION_ERROR');

-- AlterTable: InterviewQuestion - add coding fields
ALTER TABLE "InterviewQuestion" ADD COLUMN "isCodingQuestion" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "InterviewQuestion" ADD COLUMN "starterCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN "solutionCode" JSONB;
ALTER TABLE "InterviewQuestion" ADD COLUMN "functionSignature" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN "constraints" TEXT;
ALTER TABLE "InterviewQuestion" ADD COLUMN "examples" JSONB;

-- AlterTable: InterviewLeaderboard - add coding metrics
ALTER TABLE "InterviewLeaderboard" ADD COLUMN "problemsSolved" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "InterviewLeaderboard" ADD COLUMN "acceptanceRate" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable: TestCase
CREATE TABLE "TestCase" (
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
CREATE TABLE "CodeSubmission" (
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

-- CreateIndex
CREATE INDEX "TestCase_questionId_isHidden_order_idx" ON "TestCase"("questionId", "isHidden", "order");
CREATE INDEX "InterviewQuestion_isCodingQuestion_isActive_idx" ON "InterviewQuestion"("isCodingQuestion", "isActive");
CREATE INDEX "CodeSubmission_userId_questionId_createdAt_idx" ON "CodeSubmission"("userId", "questionId", "createdAt");
CREATE INDEX "CodeSubmission_userId_status_idx" ON "CodeSubmission"("userId", "status");

-- AddForeignKey
ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CodeSubmission" ADD CONSTRAINT "CodeSubmission_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
