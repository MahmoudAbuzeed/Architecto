-- Add Product Management branch LearnCategory enum values
-- Uses pg_enum lookup to be idempotent (safe to re-run)

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'UX_RESEARCH' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'UX_RESEARCH'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PRODUCT_ANALYTICS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'PRODUCT_ANALYTICS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'GROWTH' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'GROWTH'; END IF; END $$;
