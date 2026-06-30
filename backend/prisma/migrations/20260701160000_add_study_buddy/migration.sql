-- Study-buddy peer graph: connections, shared streaks, cooperative quests.
-- Fresh enum (no DROP-DEFAULT dance). FKs CASCADE, except the optional
-- shared-streak link which SET NULLs (cascading a streak delete onto the
-- connection would be wrong).

CREATE TYPE "ConnectionStatus" AS ENUM ('PENDING', 'ACCEPTED', 'BLOCKED');

CREATE TABLE "SharedStreak" (
  "id" TEXT NOT NULL,
  "userAId" TEXT NOT NULL,
  "userBId" TEXT NOT NULL,
  "currentStreak" INTEGER NOT NULL DEFAULT 0,
  "longestStreak" INTEGER NOT NULL DEFAULT 0,
  "lastBothActiveDay" DATE,
  "userAActiveDay" DATE,
  "userBActiveDay" DATE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SharedStreak_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SharedStreak_userAId_idx" ON "SharedStreak"("userAId");
CREATE INDEX "SharedStreak_userBId_idx" ON "SharedStreak"("userBId");

CREATE TABLE "UserConnection" (
  "id" TEXT NOT NULL,
  "requesterId" TEXT NOT NULL,
  "addresseeId" TEXT,
  "status" "ConnectionStatus" NOT NULL DEFAULT 'PENDING',
  "inviteCode" TEXT,
  "sharedStreakId" TEXT,
  "lastNudgeAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "acceptedAt" TIMESTAMP(3),
  CONSTRAINT "UserConnection_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "UserConnection_inviteCode_key" ON "UserConnection"("inviteCode");
CREATE UNIQUE INDEX "UserConnection_sharedStreakId_key" ON "UserConnection"("sharedStreakId");
CREATE INDEX "UserConnection_requesterId_status_idx" ON "UserConnection"("requesterId", "status");
CREATE INDEX "UserConnection_addresseeId_status_idx" ON "UserConnection"("addresseeId", "status");

CREATE TABLE "CoopQuest" (
  "id" TEXT NOT NULL,
  "connectionId" TEXT NOT NULL,
  "weekStart" DATE NOT NULL,
  "goalType" TEXT NOT NULL DEFAULT 'TOPICS',
  "goalTarget" INTEGER NOT NULL DEFAULT 5,
  "progress" INTEGER NOT NULL DEFAULT 0,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CoopQuest_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CoopQuest_connectionId_weekStart_key" ON "CoopQuest"("connectionId", "weekStart");

ALTER TABLE "UserConnection" ADD CONSTRAINT "UserConnection_requesterId_fkey"
  FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserConnection" ADD CONSTRAINT "UserConnection_addresseeId_fkey"
  FOREIGN KEY ("addresseeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserConnection" ADD CONSTRAINT "UserConnection_sharedStreakId_fkey"
  FOREIGN KEY ("sharedStreakId") REFERENCES "SharedStreak"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CoopQuest" ADD CONSTRAINT "CoopQuest_connectionId_fkey"
  FOREIGN KEY ("connectionId") REFERENCES "UserConnection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
