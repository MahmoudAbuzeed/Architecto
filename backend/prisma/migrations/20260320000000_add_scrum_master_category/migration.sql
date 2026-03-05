-- Add SCRUM_MASTER to LearnCategory enum
-- Uses pg_enum lookup to be idempotent (safe to re-run)

-- Agile & Process branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SCRUM_MASTER' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'SCRUM_MASTER'; END IF; END $$;
