-- Weekly skill-banded leagues. Fresh enum (no DROP-DEFAULT dance needed — that
-- rule applies only when CHANGING an existing enum column). All FKs CASCADE.

CREATE TYPE "LeagueTier" AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND');

ALTER TABLE "User" ADD COLUMN "leaguesEnabled" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "League" (
  "id" TEXT NOT NULL,
  "tier" "LeagueTier" NOT NULL DEFAULT 'BRONZE',
  "weekStart" DATE NOT NULL,
  "cohortIndex" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "League_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "League_tier_weekStart_cohortIndex_key" ON "League"("tier", "weekStart", "cohortIndex");
CREATE INDEX "League_weekStart_status_idx" ON "League"("weekStart", "status");

CREATE TABLE "LeagueMembership" (
  "id" TEXT NOT NULL,
  "leagueId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "weeklyXp" INTEGER NOT NULL DEFAULT 0,
  "rank" INTEGER,
  "result" TEXT,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LeagueMembership_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "LeagueMembership_leagueId_userId_key" ON "LeagueMembership"("leagueId", "userId");
CREATE INDEX "LeagueMembership_leagueId_weeklyXp_idx" ON "LeagueMembership"("leagueId", "weeklyXp" DESC);
CREATE INDEX "LeagueMembership_userId_idx" ON "LeagueMembership"("userId");

ALTER TABLE "LeagueMembership" ADD CONSTRAINT "LeagueMembership_leagueId_fkey"
  FOREIGN KEY ("leagueId") REFERENCES "League"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LeagueMembership" ADD CONSTRAINT "LeagueMembership_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
