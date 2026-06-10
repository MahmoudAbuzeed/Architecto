-- Add per-dimension actionable improvement steps to design scores
-- (Phase 4: actionable scoring — "to go from 6 to 8, do X, Y, Z").
ALTER TABLE "DesignScore"
  ADD COLUMN IF NOT EXISTS "improvements" JSONB;
