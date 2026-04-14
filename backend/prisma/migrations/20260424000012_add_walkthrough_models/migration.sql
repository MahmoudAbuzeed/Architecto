-- Add WALKTHROUGH to SessionMode enum (idempotent)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'WALKTHROUGH' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'SessionMode')) THEN
    ALTER TYPE "SessionMode" ADD VALUE 'WALKTHROUGH';
  END IF;
END $$;

-- CreateTable: Walkthrough
CREATE TABLE "Walkthrough" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'generating',
    "totalSteps" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Walkthrough_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Walkthrough_sessionId_key" ON "Walkthrough"("sessionId");
CREATE INDEX "Walkthrough_topicSlug_idx" ON "Walkthrough"("topicSlug");

ALTER TABLE "Walkthrough" ADD CONSTRAINT "Walkthrough_sessionId_fkey"
  FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: WalkthroughStep
CREATE TABLE "WalkthroughStep" (
    "id" TEXT NOT NULL,
    "walkthroughId" TEXT NOT NULL,
    "stepIndex" INTEGER NOT NULL,
    "narration" TEXT NOT NULL,
    "diagramDelta" JSONB,
    "checkpoint" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WalkthroughStep_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WalkthroughStep_walkthroughId_stepIndex_key"
  ON "WalkthroughStep"("walkthroughId", "stepIndex");

ALTER TABLE "WalkthroughStep" ADD CONSTRAINT "WalkthroughStep_walkthroughId_fkey"
  FOREIGN KEY ("walkthroughId") REFERENCES "Walkthrough"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: WalkthroughCheckpointAttempt
CREATE TABLE "WalkthroughCheckpointAttempt" (
    "id" TEXT NOT NULL,
    "walkthroughId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stepIndex" INTEGER NOT NULL,
    "selectedIndex" INTEGER NOT NULL,
    "correct" BOOLEAN NOT NULL,
    "attemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WalkthroughCheckpointAttempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WalkthroughCheckpointAttempt_walkthroughId_userId_idx"
  ON "WalkthroughCheckpointAttempt"("walkthroughId", "userId");

ALTER TABLE "WalkthroughCheckpointAttempt" ADD CONSTRAINT "WalkthroughCheckpointAttempt_walkthroughId_fkey"
  FOREIGN KEY ("walkthroughId") REFERENCES "Walkthrough"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WalkthroughCheckpointAttempt" ADD CONSTRAINT "WalkthroughCheckpointAttempt_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
