-- ─────────────────────────────────────────────────────────────────────────────
-- Captures all remaining schema drift so that prisma migrate diff produces
-- no output after all migrations are applied to a fresh database.
-- All statements are written to be idempotent where possible.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── User: email-verification / password-reset fields ─────────────────────────

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isEmailVerified"         BOOLEAN      NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerificationToken"  TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerificationExpiry" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "passwordResetToken"      TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "passwordResetExpiry"     TIMESTAMP(3);

-- ── Team: remove DB-level DEFAULT on inviteCode (Prisma handles it at app level)

ALTER TABLE "Team" ALTER COLUMN "inviteCode" DROP DEFAULT;

-- ── LearnerProfile: remove DB-level DEFAULT on customTopicOrder ───────────────

ALTER TABLE "LearnerProfile" ALTER COLUMN "customTopicOrder" DROP DEFAULT;

-- ── ArchitectureDecision: remove array DEFAULT values ────────────────────────

ALTER TABLE "ArchitectureDecision" ALTER COLUMN "alternatives" DROP DEFAULT;
ALTER TABLE "ArchitectureDecision" ALTER COLUMN "consequences" DROP DEFAULT;

-- ── ArchitectureBenchmark: remove topPatterns DEFAULT ────────────────────────

ALTER TABLE "ArchitectureBenchmark" ALTER COLUMN "topPatterns" DROP DEFAULT;

-- ── EnterpriseAccount: remove updatedAt DEFAULT (Prisma uses @updatedAt) ─────

ALTER TABLE "EnterpriseAccount" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- ── Gamification tables: remove gen_random_uuid() DEFAULT on id columns ──────
-- (Prisma @id @default(uuid()) generates UUIDs at app level, not DB level)

ALTER TABLE "Achievement"             ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "AchievementUnlock"       ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "DailyChallenge"          ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "LearnChallengeSubmission" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "LearnQuiz"               ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "LearnQuizAttempt"        ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "LearnQuizQuestion"       ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "LearnTestCase"           ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "TopicMastery"            ALTER COLUMN "id" DROP DEFAULT;

-- ── Achievement: remove DEFAULT on icon ──────────────────────────────────────

ALTER TABLE "Achievement" ALTER COLUMN "icon" DROP DEFAULT;

-- ── LearnChallenge: remove raw SQL defaults ───────────────────────────────────

ALTER TABLE "LearnChallenge" ALTER COLUMN "id"          DROP DEFAULT;
ALTER TABLE "LearnChallenge" ALTER COLUMN "starterCode" DROP DEFAULT;
ALTER TABLE "LearnChallenge" ALTER COLUMN "hints"       DROP DEFAULT;
ALTER TABLE "LearnChallenge" ALTER COLUMN "updatedAt"   DROP DEFAULT;

-- ── LearnQuizAttempt: remove answers DEFAULT ─────────────────────────────────

ALTER TABLE "LearnQuizAttempt" ALTER COLUMN "answers" DROP DEFAULT;

-- ── LearnQuizQuestion: remove options DEFAULT ────────────────────────────────

ALTER TABLE "LearnQuizQuestion" ALTER COLUMN "options" DROP DEFAULT;

-- ── LearnTestCase: remove createdAt column (not in schema.prisma) ────────────

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='LearnTestCase' AND column_name='createdAt'
  ) THEN
    ALTER TABLE "LearnTestCase" DROP COLUMN "createdAt";
  END IF;
END $$;

-- ── TopicMastery: remove updatedAt DEFAULT ────────────────────────────────────

ALTER TABLE "TopicMastery" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- ── LearnLeaderboard: fix category column (TEXT -> LearnCategory enum) ────────

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='LearnLeaderboard' AND column_name='category' AND data_type='text'
  ) THEN
    ALTER TABLE "LearnLeaderboard" ALTER COLUMN "id"       DROP DEFAULT;
    ALTER TABLE "LearnLeaderboard" ALTER COLUMN "updatedAt" DROP DEFAULT;

    -- Drop the userId-only unique index (replaced by userId+category composite)
    DROP INDEX IF EXISTS "InterviewLeaderboard_userId_key";

    -- FK constraints that reference LearnLeaderboard columns must be dropped first
    ALTER TABLE "LearnLeaderboard" DROP CONSTRAINT IF EXISTS "LearnLeaderboard_userId_fkey";

    -- Convert category TEXT -> LearnCategory enum
    ALTER TABLE "LearnLeaderboard" ALTER COLUMN "category" DROP DEFAULT;
    ALTER TABLE "LearnLeaderboard"
      ALTER COLUMN "category" TYPE "LearnCategory"
      USING ("category"::text::"LearnCategory");
    ALTER TABLE "LearnLeaderboard" ALTER COLUMN "category" SET DEFAULT 'SYSTEM_DESIGN';

    -- Recreate FK
    ALTER TABLE "LearnLeaderboard"
      ADD CONSTRAINT "LearnLeaderboard_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- Also drop the old single-column unique if it still exists (outside the DO block)
DROP INDEX IF EXISTS "InterviewLeaderboard_userId_key";
ALTER TABLE "LearnLeaderboard" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "LearnLeaderboard" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- ── LearnLeaderboard: missing indexes ─────────────────────────────────────────

CREATE INDEX IF NOT EXISTS "LearnLeaderboard_totalXp_idx"     ON "LearnLeaderboard"("totalXp" DESC);
CREATE INDEX IF NOT EXISTS "LearnLeaderboard_category_idx"    ON "LearnLeaderboard"("category");
CREATE UNIQUE INDEX IF NOT EXISTS "LearnLeaderboard_userId_category_key" ON "LearnLeaderboard"("userId", "category");

-- ── Fix FK constraints for gamification tables ───────────────────────────────
-- These were created with inline REFERENCES (ON UPDATE NO ACTION).
-- Prisma expects ON UPDATE CASCADE for all @relation FKs.
-- Drop and re-create each one with the correct action.

DO $$ BEGIN ALTER TABLE "LearnTestCase"            DROP CONSTRAINT IF EXISTS "LearnTestCase_challengeId_fkey";           EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "LearnChallengeSubmission" DROP CONSTRAINT IF EXISTS "LearnChallengeSubmission_userId_fkey";      EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "LearnChallengeSubmission" DROP CONSTRAINT IF EXISTS "LearnChallengeSubmission_challengeId_fkey"; EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "LearnQuizQuestion"        DROP CONSTRAINT IF EXISTS "LearnQuizQuestion_quizId_fkey";             EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "LearnQuizAttempt"         DROP CONSTRAINT IF EXISTS "LearnQuizAttempt_userId_fkey";              EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "LearnQuizAttempt"         DROP CONSTRAINT IF EXISTS "LearnQuizAttempt_quizId_fkey";              EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "TopicMastery"             DROP CONSTRAINT IF EXISTS "TopicMastery_userId_fkey";                  EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "AchievementUnlock"        DROP CONSTRAINT IF EXISTS "AchievementUnlock_userId_fkey";             EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "AchievementUnlock"        DROP CONSTRAINT IF EXISTS "AchievementUnlock_achievementId_fkey";      EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "DailyChallenge"           DROP CONSTRAINT IF EXISTS "DailyChallenge_challengeId_fkey";           EXCEPTION WHEN undefined_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "LearnLeaderboard"         DROP CONSTRAINT IF EXISTS "LearnLeaderboard_userId_fkey";              EXCEPTION WHEN undefined_object THEN NULL; END $$;

ALTER TABLE "LearnTestCase" ADD CONSTRAINT "LearnTestCase_challengeId_fkey"
  FOREIGN KEY ("challengeId") REFERENCES "LearnChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LearnChallengeSubmission" ADD CONSTRAINT "LearnChallengeSubmission_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LearnChallengeSubmission" ADD CONSTRAINT "LearnChallengeSubmission_challengeId_fkey"
  FOREIGN KEY ("challengeId") REFERENCES "LearnChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LearnQuizQuestion" ADD CONSTRAINT "LearnQuizQuestion_quizId_fkey"
  FOREIGN KEY ("quizId") REFERENCES "LearnQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LearnQuizAttempt" ADD CONSTRAINT "LearnQuizAttempt_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LearnQuizAttempt" ADD CONSTRAINT "LearnQuizAttempt_quizId_fkey"
  FOREIGN KEY ("quizId") REFERENCES "LearnQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TopicMastery" ADD CONSTRAINT "TopicMastery_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AchievementUnlock" ADD CONSTRAINT "AchievementUnlock_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AchievementUnlock" ADD CONSTRAINT "AchievementUnlock_achievementId_fkey"
  FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DailyChallenge" ADD CONSTRAINT "DailyChallenge_challengeId_fkey"
  FOREIGN KEY ("challengeId") REFERENCES "LearnChallenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LearnLeaderboard" ADD CONSTRAINT "LearnLeaderboard_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── PublishedDesign: change sessionId FK from RESTRICT to CASCADE ─────────────

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname='PublishedDesign_sessionId_fkey') THEN
    ALTER TABLE "PublishedDesign" DROP CONSTRAINT "PublishedDesign_sessionId_fkey";
  END IF;
END $$;
ALTER TABLE "PublishedDesign" ADD CONSTRAINT "PublishedDesign_sessionId_fkey"
  FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Missing indexes ────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS "AchievementUnlock_userId_unlockedAt_idx"
  ON "AchievementUnlock"("userId", "unlockedAt");

CREATE INDEX IF NOT EXISTS "DailyChallenge_date_idx"
  ON "DailyChallenge"("date");

CREATE INDEX IF NOT EXISTS "LearnChallenge_topicSlug_order_idx"
  ON "LearnChallenge"("topicSlug", "order");

CREATE INDEX IF NOT EXISTS "LearnChallenge_topicSlug_isActive_idx"
  ON "LearnChallenge"("topicSlug", "isActive");

CREATE INDEX IF NOT EXISTS "LearnChallengeSubmission_userId_challengeId_createdAt_idx"
  ON "LearnChallengeSubmission"("userId", "challengeId", "createdAt");

CREATE INDEX IF NOT EXISTS "LearnQuiz_topicSlug_phase_idx"
  ON "LearnQuiz"("topicSlug", "phase");

CREATE INDEX IF NOT EXISTS "LearnQuizAttempt_userId_quizId_idx"
  ON "LearnQuizAttempt"("userId", "quizId");

CREATE INDEX IF NOT EXISTS "LearnQuizQuestion_quizId_order_idx"
  ON "LearnQuizQuestion"("quizId", "order");

CREATE INDEX IF NOT EXISTS "LearnTestCase_challengeId_isHidden_order_idx"
  ON "LearnTestCase"("challengeId", "isHidden", "order");

CREATE INDEX IF NOT EXISTS "TopicMastery_userId_nextReviewAt_idx"
  ON "TopicMastery"("userId", "nextReviewAt");
