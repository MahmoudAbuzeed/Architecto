-- Cross-user cache of AI career-path generations (goal-less requests only).
-- Keyed by (track, levels, promptVersion, topicsFingerprint); stale rows
-- self-invalidate when the prompt version or the track's topic list changes.

-- CreateTable
CREATE TABLE "CareerPathGenerationCache" (
    "id" TEXT NOT NULL,
    "track" "LearnCategory" NOT NULL,
    "currentLevel" "CareerLevel" NOT NULL,
    "targetLevel" "CareerLevel" NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "topicsFingerprint" TEXT NOT NULL,
    "responseText" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "totalTokens" INTEGER NOT NULL,
    "creditsUsed" DOUBLE PRECISION NOT NULL,
    "creditMultiplier" DOUBLE PRECISION NOT NULL,
    "modelUsed" TEXT NOT NULL,
    "hitCount" INTEGER NOT NULL DEFAULT 0,
    "lastHitAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerPathGenerationCache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CareerPathGenerationCache_track_currentLevel_targetLevel_pr_key" ON "CareerPathGenerationCache"("track", "currentLevel", "targetLevel", "promptVersion", "topicsFingerprint");
