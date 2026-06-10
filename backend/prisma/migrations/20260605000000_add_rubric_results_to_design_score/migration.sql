-- Add per-requirement rubric evaluation to design scores (Learn → Design
-- bridge: scoring a design that came from a practice challenge).
ALTER TABLE "DesignScore"
  ADD COLUMN IF NOT EXISTS "rubricResults" JSONB;
