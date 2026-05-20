-- Add language preference to LearnerProfile
-- Stores natural language (en, ar, es, …) and optional Arabic dialect.
ALTER TABLE "LearnerProfile" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'en';
ALTER TABLE "LearnerProfile" ADD COLUMN "dialect" TEXT;
