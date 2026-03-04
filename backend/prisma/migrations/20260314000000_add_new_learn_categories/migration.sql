-- Add all new LearnCategory enum values (61 new tracks across 7 branches)
-- Uses pg_enum lookup to be idempotent (safe to re-run)
-- Note: '"LearnCategory"' with embedded double-quotes is required for case-sensitive type resolution

-- Fundamentals branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'ALGORITHMS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'ALGORITHMS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'OOP' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'OOP'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'FUNCTIONAL_PROGRAMMING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'FUNCTIONAL_PROGRAMMING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CONCURRENCY' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CONCURRENCY'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATABASES_FUNDAMENTALS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DATABASES_FUNDAMENTALS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CLEAN_CODE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CLEAN_CODE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SOFTWARE_ENGINEERING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'SOFTWARE_ENGINEERING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'COMPUTER_NETWORKS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'COMPUTER_NETWORKS'; END IF; END $$;

-- Web Development branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'WEB_PERFORMANCE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'WEB_PERFORMANCE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'ACCESSIBILITY' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'ACCESSIBILITY'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'GRAPHQL' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'GRAPHQL'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'FULLSTACK' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'FULLSTACK'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PWA' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'PWA'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'TYPESCRIPT' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'TYPESCRIPT'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CSS_ARCHITECTURE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CSS_ARCHITECTURE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'REACT_ECOSYSTEM' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'REACT_ECOSYSTEM'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'REALTIME_WEB' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'REALTIME_WEB'; END IF; END $$;

-- Mobile Development branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'FLUTTER' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'FLUTTER'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MOBILE_PERFORMANCE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MOBILE_PERFORMANCE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'AR_VR' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'AR_VR'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'REACT_NATIVE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'REACT_NATIVE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'KOTLIN_MULTIPLATFORM' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'KOTLIN_MULTIPLATFORM'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MOBILE_ARCHITECTURE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MOBILE_ARCHITECTURE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MOBILE_CI_CD' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MOBILE_CI_CD'; END IF; END $$;

-- Architecture branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DISTRIBUTED_SYSTEMS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DISTRIBUTED_SYSTEMS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'EVENT_DRIVEN' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'EVENT_DRIVEN'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CLOUD_ARCHITECTURE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CLOUD_ARCHITECTURE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DDD' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DDD'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'API_DESIGN' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'API_DESIGN'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATABASE_DESIGN' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DATABASE_DESIGN'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MESSAGING_SYSTEMS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MESSAGING_SYSTEMS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SERVERLESS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'SERVERLESS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CACHING_STRATEGIES' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CACHING_STRATEGIES'; END IF; END $$;

-- Data & AI branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'NLP' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'NLP'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'COMPUTER_VISION' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'COMPUTER_VISION'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MLOPS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MLOPS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'BIG_DATA' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'BIG_DATA'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DEEP_LEARNING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DEEP_LEARNING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'GENERATIVE_AI' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'GENERATIVE_AI'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATA_SCIENCE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DATA_SCIENCE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATA_VISUALIZATION' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DATA_VISUALIZATION'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'RECOMMENDER_SYSTEMS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'RECOMMENDER_SYSTEMS'; END IF; END $$;

-- Infrastructure branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'KUBERNETES' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'KUBERNETES'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CLOUD_PLATFORMS' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CLOUD_PLATFORMS'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'NETWORKING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'NETWORKING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'OBSERVABILITY' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'OBSERVABILITY'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SRE' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'SRE'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'TERRAFORM' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'TERRAFORM'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DOCKER' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DOCKER'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'LINUX' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'LINUX'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SERVICE_MESH' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'SERVICE_MESH'; END IF; END $$;

-- Quality & Testing branch
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MANUAL_TESTING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MANUAL_TESTING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'AUTOMATION' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'AUTOMATION'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'API_TESTING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'API_TESTING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PERFORMANCE_TESTING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'PERFORMANCE_TESTING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'MOBILE_QA' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'MOBILE_QA'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'TDD' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'TDD'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'CI_CD' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'CI_CD'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'SECURITY_TESTING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'SECURITY_TESTING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'ACCESSIBILITY_TESTING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'ACCESSIBILITY_TESTING'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'TEST_MANAGEMENT' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'TEST_MANAGEMENT'; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'DATABASE_TESTING' AND enumtypid = '"LearnCategory"'::regtype) THEN ALTER TYPE "LearnCategory" ADD VALUE 'DATABASE_TESTING'; END IF; END $$;
