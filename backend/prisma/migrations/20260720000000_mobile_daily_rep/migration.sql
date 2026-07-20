-- CreateEnum
CREATE TYPE "RepSource" AS ENUM ('DAILY', 'DRILL');

-- CreateTable
CREATE TABLE "DailyRep" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "questionId" TEXT NOT NULL,
    "attemptId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyRep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RepAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "source" "RepSource" NOT NULL DEFAULT 'DAILY',
    "language" TEXT NOT NULL DEFAULT 'en',
    "inputMode" TEXT NOT NULL,
    "transcript" TEXT NOT NULL,
    "durationSeconds" INTEGER,
    "score" INTEGER NOT NULL,
    "scoreLabel" TEXT NOT NULL,
    "verdict" TEXT NOT NULL,
    "covered" TEXT[],
    "missed" TEXT[],
    "followUpQuestion" TEXT,
    "followUpTranscript" TEXT,
    "followUpFeedback" TEXT,
    "followUpXp" INTEGER NOT NULL DEFAULT 0,
    "followUpAnsweredAt" TIMESTAMP(3),
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RepAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DailyRep_attemptId_key" ON "DailyRep"("attemptId");

-- CreateIndex
CREATE UNIQUE INDEX "DailyRep_userId_day_key" ON "DailyRep"("userId", "day");

-- CreateIndex
CREATE INDEX "RepAttempt_userId_createdAt_idx" ON "RepAttempt"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "RepAttempt_userId_questionId_idx" ON "RepAttempt"("userId", "questionId");

-- CreateIndex
CREATE INDEX "RepAttempt_userId_source_createdAt_idx" ON "RepAttempt"("userId", "source", "createdAt");

-- AddForeignKey
ALTER TABLE "DailyRep" ADD CONSTRAINT "DailyRep_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyRep" ADD CONSTRAINT "DailyRep_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyRep" ADD CONSTRAINT "DailyRep_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "RepAttempt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepAttempt" ADD CONSTRAINT "RepAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepAttempt" ADD CONSTRAINT "RepAttempt_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InterviewQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

