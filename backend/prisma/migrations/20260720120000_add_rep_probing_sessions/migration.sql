-- CreateEnum
CREATE TYPE "RepAttemptStatus" AS ENUM ('COMPLETED', 'PROBING');

-- AlterTable
ALTER TABLE "RepAttempt" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "finalScore" INTEGER,
ADD COLUMN     "finalVerdict" TEXT,
ADD COLUMN     "maxProbes" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "probeXp" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "status" "RepAttemptStatus" NOT NULL DEFAULT 'COMPLETED';

-- CreateTable
CREATE TABLE "RepProbe" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "question" TEXT NOT NULL,
    "targetGap" TEXT,
    "transcript" TEXT,
    "inputMode" TEXT,
    "addressed" BOOLEAN,
    "feedback" TEXT,
    "remainingGaps" TEXT[],
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "answeredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RepProbe_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RepProbe_attemptId_index_key" ON "RepProbe"("attemptId", "index");

-- AddForeignKey
ALTER TABLE "RepProbe" ADD CONSTRAINT "RepProbe_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "RepAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
