-- CreateEnum
CREATE TYPE "CareerLevel" AS ENUM ('JUNIOR', 'MID_LEVEL', 'SENIOR', 'STAFF', 'LEAD');

-- AlterTable: Add AI generation fields to CareerPath
ALTER TABLE "CareerPath" ADD COLUMN "isAIGenerated" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "CareerPath" ADD COLUMN "track" "LearnCategory";
ALTER TABLE "CareerPath" ADD COLUMN "currentLevel" "CareerLevel";
ALTER TABLE "CareerPath" ADD COLUMN "targetLevel" "CareerLevel";
ALTER TABLE "CareerPath" ADD COLUMN "goal" TEXT;

-- AlterTable: Add phase field to CareerPathTopic
ALTER TABLE "CareerPathTopic" ADD COLUMN "phase" TEXT;
