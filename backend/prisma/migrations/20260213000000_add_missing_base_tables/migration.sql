-- ─────────────────────────────────────────────────────────────────────────────
-- This migration creates all tables and enums that were omitted from the
-- original migration history. It runs immediately after the initial baseline
-- so that later migrations (which ALTER these tables) find them already present.
-- All CREATE statements use IF NOT EXISTS to be safe on databases that may
-- already have some of these objects.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Enums ────────────────────────────────────────────────────────────────────

DO $$ BEGIN
  CREATE TYPE "TeamRole" AS ENUM ('OWNER', 'ADMIN', 'MEMBER', 'VIEWER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "ReviewStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DecisionStatus" AS ENUM ('PROPOSED', 'ACCEPTED', 'DEPRECATED', 'SUPERSEDED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "SessionMode" AS ENUM ('DESIGN', 'ANALYZE', 'LEARN', 'INTERVIEW');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── DesignSession: missing columns ───────────────────────────────────────────
-- mode and topicSlug are in schema.prisma but were never added via ALTER TABLE.
-- exercisesCompleted/exercisesCorrect/exerciseXpAwarded are added in
-- 20260304000000_add_session_exercise_tracking — do NOT add them here.

ALTER TABLE "DesignSession"
  ADD COLUMN IF NOT EXISTS "mode" "SessionMode" NOT NULL DEFAULT 'DESIGN';

ALTER TABLE "DesignSession"
  ADD COLUMN IF NOT EXISTS "topicSlug" TEXT;

-- ── Team ─────────────────────────────────────────────────────────────────────
-- "settings" column is added by 20260227100000_add_learn_path_team_settings.

CREATE TABLE IF NOT EXISTS "Team" (
    "id"          TEXT        NOT NULL,
    "name"        TEXT        NOT NULL,
    "slug"        TEXT        NOT NULL,
    "description" TEXT,
    "ownerId"     TEXT        NOT NULL,
    "inviteCode"  TEXT        NOT NULL DEFAULT gen_random_uuid()::text,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Team_slug_key"       ON "Team"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "Team_inviteCode_key" ON "Team"("inviteCode");

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Team_ownerId_fkey') THEN
    ALTER TABLE "Team" ADD CONSTRAINT "Team_ownerId_fkey"
      FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE NOT VALID;
    ALTER TABLE "Team" VALIDATE CONSTRAINT "Team_ownerId_fkey";
  END IF; END $$;

-- ── TeamMember ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "TeamMember" (
    "id"       TEXT         NOT NULL,
    "teamId"   TEXT         NOT NULL,
    "userId"   TEXT         NOT NULL,
    "role"     "TeamRole"   NOT NULL DEFAULT 'MEMBER',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "TeamMember_teamId_userId_key" ON "TeamMember"("teamId", "userId");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TeamMember_teamId_fkey') THEN
  ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TeamMember_userId_fkey') THEN
  ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

-- ── TeamSession ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "TeamSession" (
    "id"           TEXT           NOT NULL,
    "teamId"       TEXT           NOT NULL,
    "sessionId"    TEXT           NOT NULL,
    "sharedBy"     TEXT           NOT NULL,
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'DRAFT',
    "sharedAt"     TIMESTAMP(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "TeamSession_teamId_sessionId_key" ON "TeamSession"("teamId", "sessionId");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TeamSession_teamId_fkey') THEN
  ALTER TABLE "TeamSession" ADD CONSTRAINT "TeamSession_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TeamSession_sessionId_fkey') THEN
  ALTER TABLE "TeamSession" ADD CONSTRAINT "TeamSession_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

-- ── TeamActivityLog ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "TeamActivityLog" (
    "id"        TEXT         NOT NULL,
    "teamId"    TEXT         NOT NULL,
    "userId"    TEXT         NOT NULL,
    "action"    TEXT         NOT NULL,
    "targetId"  TEXT,
    "metadata"  JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamActivityLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "TeamActivityLog_teamId_createdAt_idx" ON "TeamActivityLog"("teamId", "createdAt");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TeamActivityLog_teamId_fkey') THEN
  ALTER TABLE "TeamActivityLog" ADD CONSTRAINT "TeamActivityLog_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'TeamActivityLog_userId_fkey') THEN
  ALTER TABLE "TeamActivityLog" ADD CONSTRAINT "TeamActivityLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

-- ── DesignComment ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "DesignComment" (
    "id"        TEXT         NOT NULL,
    "sessionId" TEXT         NOT NULL,
    "userId"    TEXT         NOT NULL,
    "content"   TEXT         NOT NULL,
    "parentId"  TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DesignComment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "DesignComment_sessionId_createdAt_idx" ON "DesignComment"("sessionId", "createdAt");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'DesignComment_sessionId_fkey') THEN
  ALTER TABLE "DesignComment" ADD CONSTRAINT "DesignComment_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'DesignComment_userId_fkey') THEN
  ALTER TABLE "DesignComment" ADD CONSTRAINT "DesignComment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'DesignComment_parentId_fkey') THEN
  ALTER TABLE "DesignComment" ADD CONSTRAINT "DesignComment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "DesignComment"("id") ON DELETE SET NULL ON UPDATE CASCADE; END IF; END $$;

-- ── ArchitectureDecision ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "ArchitectureDecision" (
    "id"           TEXT             NOT NULL,
    "teamId"       TEXT             NOT NULL,
    "title"        TEXT             NOT NULL,
    "context"      TEXT             NOT NULL,
    "decision"     TEXT             NOT NULL,
    "alternatives" TEXT[]           NOT NULL DEFAULT '{}',
    "consequences" TEXT[]           NOT NULL DEFAULT '{}',
    "status"       "DecisionStatus" NOT NULL DEFAULT 'PROPOSED',
    "authorId"     TEXT             NOT NULL,
    "sessionId"    TEXT,
    "createdAt"    TIMESTAMP(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    TIMESTAMP(3)     NOT NULL,

    CONSTRAINT "ArchitectureDecision_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ArchitectureDecision_teamId_createdAt_idx" ON "ArchitectureDecision"("teamId", "createdAt");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ArchitectureDecision_teamId_fkey') THEN
  ALTER TABLE "ArchitectureDecision" ADD CONSTRAINT "ArchitectureDecision_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

-- ── ArchitecturePattern ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "ArchitecturePattern" (
    "id"             TEXT         NOT NULL,
    "category"       TEXT         NOT NULL,
    "pattern"        TEXT         NOT NULL,
    "techStack"      JSONB        NOT NULL,
    "scale"          TEXT,
    "industry"       TEXT,
    "score"          DOUBLE PRECISION,
    "scoreDimension" TEXT,
    "sourceType"     TEXT         NOT NULL,
    "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArchitecturePattern_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ArchitecturePattern_category_pattern_idx" ON "ArchitecturePattern"("category", "pattern");
CREATE INDEX IF NOT EXISTS "ArchitecturePattern_scale_createdAt_idx"   ON "ArchitecturePattern"("scale", "createdAt");

-- ── ArchitectureBenchmark ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "ArchitectureBenchmark" (
    "id"          TEXT             NOT NULL,
    "dimension"   TEXT             NOT NULL,
    "scale"       TEXT             NOT NULL,
    "sampleCount" INTEGER          NOT NULL DEFAULT 0,
    "avgScore"    DOUBLE PRECISION NOT NULL DEFAULT 0,
    "medianScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "p25Score"    DOUBLE PRECISION NOT NULL DEFAULT 0,
    "p75Score"    DOUBLE PRECISION NOT NULL DEFAULT 0,
    "topPatterns" JSONB            NOT NULL DEFAULT '[]',
    "updatedAt"   TIMESTAMP(3)     NOT NULL,
    "createdAt"   TIMESTAMP(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArchitectureBenchmark_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ArchitectureBenchmark_dimension_scale_key" ON "ArchitectureBenchmark"("dimension", "scale");

-- ── Repository ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "Repository" (
    "id"            TEXT         NOT NULL,
    "userId"        TEXT         NOT NULL,
    "teamId"        TEXT,
    "name"          TEXT         NOT NULL,
    "fullName"      TEXT,
    "provider"      TEXT         NOT NULL DEFAULT 'github',
    "defaultBranch" TEXT         NOT NULL DEFAULT 'main',
    "isActive"      BOOLEAN      NOT NULL DEFAULT true,
    "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Repository_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Repository_userId_name_key" ON "Repository"("userId", "name");
CREATE INDEX IF NOT EXISTS        "Repository_userId_isActive_idx" ON "Repository"("userId", "isActive");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Repository_userId_fkey') THEN
  ALTER TABLE "Repository" ADD CONSTRAINT "Repository_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;

-- ── AnalysisReport ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "AnalysisReport" (
    "id"              TEXT             NOT NULL,
    "sessionId"       TEXT             NOT NULL,
    "repositoryId"    TEXT,
    "projectName"     TEXT             NOT NULL,
    "projectReport"   JSONB            NOT NULL,
    "overallScore"    DOUBLE PRECISION,
    "architecture"    DOUBLE PRECISION,
    "scalability"     DOUBLE PRECISION,
    "security"        DOUBLE PRECISION,
    "reliability"     DOUBLE PRECISION,
    "maintainability" DOUBLE PRECISION,
    "devops"          DOUBLE PRECISION,
    "performance"     DOUBLE PRECISION,
    "findings"        JSONB,
    "recommendations" JSONB,
    "createdAt"       TIMESTAMP(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"       TIMESTAMP(3)     NOT NULL,

    CONSTRAINT "AnalysisReport_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "AnalysisReport_sessionId_key" ON "AnalysisReport"("sessionId");
CREATE INDEX IF NOT EXISTS        "AnalysisReport_repositoryId_createdAt_idx" ON "AnalysisReport"("repositoryId", "createdAt");

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'AnalysisReport_sessionId_fkey') THEN
  ALTER TABLE "AnalysisReport" ADD CONSTRAINT "AnalysisReport_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE CASCADE ON UPDATE CASCADE; END IF; END $$;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'AnalysisReport_repositoryId_fkey') THEN
  ALTER TABLE "AnalysisReport" ADD CONSTRAINT "AnalysisReport_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "Repository"("id") ON DELETE SET NULL ON UPDATE CASCADE; END IF; END $$;
