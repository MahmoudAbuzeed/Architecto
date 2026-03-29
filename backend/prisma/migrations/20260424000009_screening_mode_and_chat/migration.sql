-- CreateEnum: ScreeningMode
CREATE TYPE "ScreeningMode" AS ENUM ('QUIZ', 'CHAT', 'QUIZ_THEN_CHAT');

-- AlterEnum: Add new ScreeningStatus values
ALTER TYPE "ScreeningStatus" ADD VALUE IF NOT EXISTS 'QUIZ_COMPLETED';
ALTER TYPE "ScreeningStatus" ADD VALUE IF NOT EXISTS 'CHAT_IN_PROGRESS';

-- AlterTable: Add screeningMode and chatSystemPrompt to InterviewBlueprint
ALTER TABLE "InterviewBlueprint" ADD COLUMN "screeningMode" "ScreeningMode" NOT NULL DEFAULT 'QUIZ';
ALTER TABLE "InterviewBlueprint" ADD COLUMN "chatSystemPrompt" TEXT;

-- AlterTable: Add quizScoreThreshold to PipelineConfig
ALTER TABLE "PipelineConfig" ADD COLUMN "quizScoreThreshold" DOUBLE PRECISION NOT NULL DEFAULT 60;

-- AlterTable: Add chat/quiz fields to CandidateScreening
ALTER TABLE "CandidateScreening" ADD COLUMN "chatTranscript" JSONB;
ALTER TABLE "CandidateScreening" ADD COLUMN "quizScore" DOUBLE PRECISION;
ALTER TABLE "CandidateScreening" ADD COLUMN "currentStep" TEXT;
