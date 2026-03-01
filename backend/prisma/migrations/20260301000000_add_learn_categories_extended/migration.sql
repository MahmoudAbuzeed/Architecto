-- Add new LearnCategory enum values (idempotent)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DEVOPS' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'DEVOPS';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'FRONTEND' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'FRONTEND';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'BACKEND' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'BACKEND';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MOBILE' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'MOBILE';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'AI_ML' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'AI_ML';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SECURITY' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'SECURITY';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATA_ENGINEERING' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'LearnCategory')) THEN
    ALTER TYPE "LearnCategory" ADD VALUE 'DATA_ENGINEERING';
  END IF;
END $$;
