-- CreateEnum: LearnerLevel (used by LearnerProfile)
CREATE TYPE "LearnerLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateTable: LearnerProfile
-- (category column added in 20260226100000; customTopicOrder in 20260227100000;
--  currentStreak/longestStreak/lastActivityAt in 20260228000000)
CREATE TABLE "LearnerProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "level" "LearnerLevel" NOT NULL DEFAULT 'BEGINNER',
    "assessmentCompleted" BOOLEAN NOT NULL DEFAULT false,
    "assessmentSummary" JSONB,
    "completedTopics" TEXT[],
    "currentTopicSlug" TEXT,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearnerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearnerProfile_userId_key" ON "LearnerProfile"("userId");

-- AddForeignKey
ALTER TABLE "LearnerProfile" ADD CONSTRAINT "LearnerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "InterviewQuestion" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "estimatedMinutes" INTEGER NOT NULL,
    "keyTopics" TEXT[],
    "interviewerNotes" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InterviewQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InterviewQuestion_slug_key" ON "InterviewQuestion"("slug");

-- CreateIndex
CREATE INDEX "InterviewQuestion_difficulty_isActive_idx" ON "InterviewQuestion"("difficulty", "isActive");

-- CreateIndex
CREATE INDEX "InterviewQuestion_category_isActive_idx" ON "InterviewQuestion"("category", "isActive");

-- CreateTable: InterviewResult (interviewCategory added in later migration)
CREATE TABLE "InterviewResult" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionSlug" TEXT NOT NULL,
    "overallScore" DOUBLE PRECISION,
    "requirements" DOUBLE PRECISION,
    "highLevelDesign" DOUBLE PRECISION,
    "deepDive" DOUBLE PRECISION,
    "tradeoffs" DOUBLE PRECISION,
    "communication" DOUBLE PRECISION,
    "diagramQuality" DOUBLE PRECISION,
    "feedback" JSONB,
    "strengths" TEXT[],
    "improvements" TEXT[],
    "durationSeconds" INTEGER,
    "whiteboardData" JSONB,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InterviewResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable: InterviewLeaderboard (interviewCategory, problemsSolved, acceptanceRate added in later migrations)
CREATE TABLE "InterviewLeaderboard" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "totalInterviews" INTEGER NOT NULL DEFAULT 0,
    "averageScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bestScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "easyCount" INTEGER NOT NULL DEFAULT 0,
    "mediumCount" INTEGER NOT NULL DEFAULT 0,
    "hardCount" INTEGER NOT NULL DEFAULT 0,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "lastInterviewAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InterviewLeaderboard_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InterviewResult_sessionId_key" ON "InterviewResult"("sessionId");

-- CreateIndex
CREATE INDEX "InterviewResult_userId_createdAt_idx" ON "InterviewResult"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "InterviewResult_questionSlug_idx" ON "InterviewResult"("questionSlug");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewLeaderboard_userId_key" ON "InterviewLeaderboard"("userId");

-- CreateIndex
CREATE INDEX "InterviewLeaderboard_averageScore_idx" ON "InterviewLeaderboard"("averageScore" DESC);

-- CreateIndex
CREATE INDEX "InterviewLeaderboard_totalInterviews_idx" ON "InterviewLeaderboard"("totalInterviews" DESC);

-- CreateIndex
CREATE INDEX "InterviewLeaderboard_bestScore_idx" ON "InterviewLeaderboard"("bestScore" DESC);

-- AddForeignKey
ALTER TABLE "InterviewResult" ADD CONSTRAINT "InterviewResult_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewResult" ADD CONSTRAINT "InterviewResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewLeaderboard" ADD CONSTRAINT "InterviewLeaderboard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
