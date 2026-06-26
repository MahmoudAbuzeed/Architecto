-- Track B (dynamic level progression): persist a rolling performance signal per
-- LearnerProfile so the learner's level can advance from sustained performance
-- instead of being frozen at the initial assessment result.
--
-- Shape (app-managed JSON):
--   { "ratings": number[], "promotions": number, "lastPromotedAt"?: string }
-- Nullable, no default — existing rows read as NULL and are treated as an empty
-- progress window by the application.

ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "levelProgress" JSONB;
