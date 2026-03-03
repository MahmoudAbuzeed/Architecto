-- AlterTable
ALTER TABLE "DesignSession" ADD COLUMN "exercisesCompleted" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "DesignSession" ADD COLUMN "exercisesCorrect" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "DesignSession" ADD COLUMN "exerciseXpAwarded" INTEGER NOT NULL DEFAULT 0;
