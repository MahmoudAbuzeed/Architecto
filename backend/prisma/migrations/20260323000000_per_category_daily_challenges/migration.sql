-- Step 1: Remove the old unique constraint on date alone
ALTER TABLE "DailyChallenge" DROP CONSTRAINT IF EXISTS "DailyChallenge_date_key";

-- Step 2: Make challengeId nullable and fix FK action
ALTER TABLE "DailyChallenge" ALTER COLUMN "challengeId" DROP NOT NULL;
ALTER TABLE "DailyChallenge" DROP CONSTRAINT IF EXISTS "DailyChallenge_challengeId_fkey";
ALTER TABLE "DailyChallenge" ADD CONSTRAINT "DailyChallenge_challengeId_fkey"
    FOREIGN KEY ("challengeId") REFERENCES "LearnChallenge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Step 3: Add new columns
ALTER TABLE "DailyChallenge" ADD COLUMN "category" "LearnCategory";
ALTER TABLE "DailyChallenge" ADD COLUMN "challengeType" TEXT NOT NULL DEFAULT 'CODING';
ALTER TABLE "DailyChallenge" ADD COLUMN "generatedContent" JSONB;

-- Step 4: Backfill category for existing rows
UPDATE "DailyChallenge" SET "category" = 'SYSTEM_DESIGN' WHERE "category" IS NULL;

-- Step 5: Make category NOT NULL
ALTER TABLE "DailyChallenge" ALTER COLUMN "category" SET NOT NULL;

-- Step 6: Add new compound unique constraint
ALTER TABLE "DailyChallenge" ADD CONSTRAINT "DailyChallenge_date_category_key" UNIQUE ("date", "category");

-- Step 7: Add composite index
CREATE INDEX "DailyChallenge_date_category_idx" ON "DailyChallenge"("date", "category");

-- Step 8: Create DailyChallengeAttempt table
CREATE TABLE "DailyChallengeAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dailyChallengeId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "xpAwarded" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyChallengeAttempt_pkey" PRIMARY KEY ("id")
);

-- Step 9: Add indexes for DailyChallengeAttempt
CREATE INDEX "DailyChallengeAttempt_userId_dailyChallengeId_idx" ON "DailyChallengeAttempt"("userId", "dailyChallengeId");
CREATE INDEX "DailyChallengeAttempt_userId_completedAt_idx" ON "DailyChallengeAttempt"("userId", "completedAt");

-- Step 10: Add foreign keys
ALTER TABLE "DailyChallengeAttempt" ADD CONSTRAINT "DailyChallengeAttempt_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DailyChallengeAttempt" ADD CONSTRAINT "DailyChallengeAttempt_dailyChallengeId_fkey"
    FOREIGN KEY ("dailyChallengeId") REFERENCES "DailyChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
