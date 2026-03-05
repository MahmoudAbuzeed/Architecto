-- Add Agile & Process branch LearnCategory enum values
-- Uses pg_enum lookup to be idempotent (safe to re-run)

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PRODUCT_OWNER' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'PRODUCT_OWNER'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'AGILE_COACHING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'AGILE_COACHING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'KANBAN' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'KANBAN'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'LEAN' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'LEAN'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PROJECT_MANAGEMENT' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'PROJECT_MANAGEMENT'; END IF; END $$;
