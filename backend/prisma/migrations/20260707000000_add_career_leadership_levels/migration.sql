-- Add leadership / management levels to CareerLevel enum.
-- These form a second ladder (Engineering Manager → Director → VP Eng → CTO)
-- that career paths can target as a fork off the IC track at Senior+.
-- Uses pg_enum lookup to stay idempotent (safe to re-run).

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'ENGINEERING_MANAGER' AND enumtypid = '"CareerLevel"'::regtype) THEN ALTER TYPE "CareerLevel" ADD VALUE 'ENGINEERING_MANAGER'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DIRECTOR' AND enumtypid = '"CareerLevel"'::regtype) THEN ALTER TYPE "CareerLevel" ADD VALUE 'DIRECTOR'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'VP_ENGINEERING' AND enumtypid = '"CareerLevel"'::regtype) THEN ALTER TYPE "CareerLevel" ADD VALUE 'VP_ENGINEERING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CTO' AND enumtypid = '"CareerLevel"'::regtype) THEN ALTER TYPE "CareerLevel" ADD VALUE 'CTO'; END IF; END $$;
