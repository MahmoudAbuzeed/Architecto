-- AlterTable: DesignSession — add difficultyTier and isDeepDive
ALTER TABLE "DesignSession" ADD COLUMN "difficultyTier" TEXT;
ALTER TABLE "DesignSession" ADD COLUMN "isDeepDive" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable: LearnerProfile — add deepDiveCompletedTopics
ALTER TABLE "LearnerProfile" ADD COLUMN "deepDiveCompletedTopics" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "LearnerProfile" ALTER COLUMN "deepDiveCompletedTopics" SET NOT NULL;

-- AlterTable: LearnChallenge — add multi-part challenge fields
ALTER TABLE "LearnChallenge" ADD COLUMN "part" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "LearnChallenge" ADD COLUMN "parentChallengeId" TEXT;

-- AddForeignKey: self-referencing FK for multi-part challenges
ALTER TABLE "LearnChallenge" ADD CONSTRAINT "LearnChallenge_parentChallengeId_fkey" FOREIGN KEY ("parentChallengeId") REFERENCES "LearnChallenge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "LearnChallenge_parentChallengeId_part_idx" ON "LearnChallenge"("parentChallengeId", "part");
