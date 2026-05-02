-- Split CompanyStandards skill fields into per-track TrackStandards.
-- Company-level identity (name, logo, culture, etc.) stays on CompanyStandards.
-- Per-discipline skills (mustHaveSkills, niceToHaveSkills, techStack) move to TrackStandards.

-- 1. Create TrackStandards table.
CREATE TABLE "TrackStandards" (
  "id"               TEXT        NOT NULL,
  "teamId"           TEXT        NOT NULL,
  "key"              TEXT        NOT NULL,
  "label"            TEXT        NOT NULL,
  "description"      TEXT,
  "mustHaveSkills"   TEXT[]      NOT NULL DEFAULT ARRAY[]::TEXT[],
  "niceToHaveSkills" TEXT[]      NOT NULL DEFAULT ARRAY[]::TEXT[],
  "techStack"        TEXT[]      NOT NULL DEFAULT ARRAY[]::TEXT[],
  "isPreset"         BOOLEAN     NOT NULL DEFAULT FALSE,
  "createdAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"        TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TrackStandards_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TrackStandards_teamId_key_key" ON "TrackStandards" ("teamId", "key");
CREATE INDEX "TrackStandards_teamId_idx" ON "TrackStandards" ("teamId");

ALTER TABLE "TrackStandards"
  ADD CONSTRAINT "TrackStandards_teamId_fkey"
  FOREIGN KEY ("teamId") REFERENCES "Team" ("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- 2. Add trackId to InterviewBlueprint (nullable, SET NULL on track delete so blueprints survive).
ALTER TABLE "InterviewBlueprint" ADD COLUMN "trackId" TEXT;
CREATE INDEX "InterviewBlueprint_trackId_idx" ON "InterviewBlueprint" ("trackId");

ALTER TABLE "InterviewBlueprint"
  ADD CONSTRAINT "InterviewBlueprint_trackId_fkey"
  FOREIGN KEY ("trackId") REFERENCES "TrackStandards" ("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Backfill: for each existing CompanyStandards row, materialize a "general" TrackStandards
--    with the same skill arrays and point that team's blueprints at it.
INSERT INTO "TrackStandards" ("id", "teamId", "key", "label", "description", "mustHaveSkills", "niceToHaveSkills", "techStack", "isPreset", "createdAt", "updatedAt")
SELECT
  gen_random_uuid()::TEXT,
  cs."teamId",
  'general',
  'General',
  'Auto-created from your previous company-wide standards. Rename or split into per-discipline tracks.',
  cs."mustHaveSkills",
  cs."niceToHaveSkills",
  cs."techStack",
  FALSE,
  NOW(),
  NOW()
FROM "CompanyStandards" cs;

UPDATE "InterviewBlueprint" b
SET "trackId" = ts."id"
FROM "TrackStandards" ts
WHERE ts."teamId" = b."teamId" AND ts."key" = 'general' AND b."trackId" IS NULL;

-- 4. Drop the moved columns from CompanyStandards.
ALTER TABLE "CompanyStandards" DROP COLUMN "techStack";
ALTER TABLE "CompanyStandards" DROP COLUMN "mustHaveSkills";
ALTER TABLE "CompanyStandards" DROP COLUMN "niceToHaveSkills";
