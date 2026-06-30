-- Adventure Presentation Layer (Learn): lesson delivery style + cliffhanger continuity.
-- All columns are nullable or NOT NULL + DEFAULT so existing rows backfill safely.

-- Per-session delivery style: 'adventure' (default, staff-engineer-in-your-ear) | 'calm'.
ALTER TABLE "DesignSession" ADD COLUMN "presentationMode" TEXT NOT NULL DEFAULT 'adventure';

-- Cliffhanger teaser the lesson planted for the next topic (nullable, Prisma-managed).
ALTER TABLE "DesignSession" ADD COLUMN "plantedHook" TEXT;

-- The last completed topic's cliffhanger in this track → "previously on…" cold open
-- on the next topic (nullable, Prisma-managed).
ALTER TABLE "LearnerProfile" ADD COLUMN "lastPlantedHook" TEXT;
