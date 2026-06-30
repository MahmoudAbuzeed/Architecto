-- Global daily streak (one row per user): forgiving, cross-category, with
-- banked "freeze" days. Per-category streaks on LearnerProfile are unchanged.

CREATE TABLE "UserStreak" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "currentStreak" INTEGER NOT NULL DEFAULT 0,
  "longestStreak" INTEGER NOT NULL DEFAULT 0,
  "lastActiveDay" DATE,
  "freezesAvailable" INTEGER NOT NULL DEFAULT 1,
  "freezesUsedThisWeek" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "UserStreak_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserStreak_userId_key" ON "UserStreak"("userId");
CREATE INDEX "UserStreak_lastActiveDay_idx" ON "UserStreak"("lastActiveDay");

ALTER TABLE "UserStreak" ADD CONSTRAINT "UserStreak_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
