-- Spoken/natural language for an interview blueprint (app code, e.g. 'en', 'ar-eg').
-- NOT NULL + DEFAULT 'en' so existing blueprints backfill to English safely.
ALTER TABLE "InterviewBlueprint" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'en';
