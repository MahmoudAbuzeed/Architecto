-- CreateEnum
CREATE TYPE "LearnCategory" AS ENUM ('SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS');

-- AlterTable: LearnerProfile
ALTER TABLE "LearnerProfile" ADD COLUMN "category" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';

-- Drop old unique constraint on userId alone and add composite unique
ALTER TABLE "LearnerProfile" DROP CONSTRAINT IF EXISTS "LearnerProfile_userId_key";
CREATE UNIQUE INDEX "LearnerProfile_userId_category_key" ON "LearnerProfile"("userId", "category");

-- AlterTable: InterviewQuestion
ALTER TABLE "InterviewQuestion" ADD COLUMN "interviewCategory" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';
CREATE INDEX "InterviewQuestion_interviewCategory_isActive_idx" ON "InterviewQuestion"("interviewCategory", "isActive");

-- AlterTable: InterviewResult
ALTER TABLE "InterviewResult" ADD COLUMN "interviewCategory" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';
CREATE INDEX "InterviewResult_interviewCategory_idx" ON "InterviewResult"("interviewCategory");

-- AlterTable: InterviewLeaderboard
ALTER TABLE "InterviewLeaderboard" ADD COLUMN "interviewCategory" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN';
ALTER TABLE "InterviewLeaderboard" DROP CONSTRAINT IF EXISTS "InterviewLeaderboard_userId_key";
CREATE UNIQUE INDEX "InterviewLeaderboard_userId_interviewCategory_key" ON "InterviewLeaderboard"("userId", "interviewCategory");
CREATE INDEX "InterviewLeaderboard_interviewCategory_idx" ON "InterviewLeaderboard"("interviewCategory");
