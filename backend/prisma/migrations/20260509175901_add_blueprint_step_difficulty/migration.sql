-- CreateEnum
CREATE TYPE "StepDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- AlterTable
ALTER TABLE "BlueprintStep" ADD COLUMN "difficulty" "StepDifficulty";
