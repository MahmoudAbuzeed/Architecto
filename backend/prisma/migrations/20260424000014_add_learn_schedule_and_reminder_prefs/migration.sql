-- CreateEnum
CREATE TYPE "LearnScheduleStatus" AS ENUM ('PENDING', 'COMPLETED', 'SKIPPED', 'MISSED');

-- CreateTable: LearnSchedule
CREATE TABLE "LearnSchedule" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "category" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN',
    "scheduledFor" DATE NOT NULL,
    "status" "LearnScheduleStatus" NOT NULL DEFAULT 'PENDING',
    "completedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LearnSchedule_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LearnSchedule_userId_topicSlug_scheduledFor_key"
  ON "LearnSchedule"("userId", "topicSlug", "scheduledFor");
CREATE INDEX "LearnSchedule_userId_scheduledFor_idx"
  ON "LearnSchedule"("userId", "scheduledFor");
CREATE INDEX "LearnSchedule_scheduledFor_status_idx"
  ON "LearnSchedule"("scheduledFor", "status");

ALTER TABLE "LearnSchedule" ADD CONSTRAINT "LearnSchedule_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable: User — learning reminder prefs
ALTER TABLE "User" ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'UTC';
ALTER TABLE "User" ADD COLUMN "reminderHour" INTEGER NOT NULL DEFAULT 9;
ALTER TABLE "User" ADD COLUMN "learningRemindersEnabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ADD COLUMN "emailUnsubscribeToken" TEXT;
ALTER TABLE "User" ADD COLUMN "lastReminderSentAt" TIMESTAMP(3);

-- Backfill unique unsubscribe tokens for existing users, then enforce NOT NULL + UNIQUE
UPDATE "User" SET "emailUnsubscribeToken" = gen_random_uuid()::text WHERE "emailUnsubscribeToken" IS NULL;
ALTER TABLE "User" ALTER COLUMN "emailUnsubscribeToken" SET NOT NULL;
CREATE UNIQUE INDEX "User_emailUnsubscribeToken_key" ON "User"("emailUnsubscribeToken");
