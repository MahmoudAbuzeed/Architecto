-- Add feature flags that were in seed.ts but missing from the earlier migration.
-- Uses ON CONFLICT to be idempotent (safe to re-run).

INSERT INTO "FeatureFlag" ("id", "key", "label", "description", "enabled", "category", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'voice_input', 'Voice Input (Speech-to-Text)', 'Controls the voice input feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'voice_listen', 'Voice Listen (Text-to-Speech)', 'Controls the voice listen feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'enterprise_dashboard', 'Enterprise Dashboard', 'Controls the enterprise dashboard feature', true, 'enterprise', NOW(), NOW()),
  (gen_random_uuid(), 'company_prep', 'Company-Specific Interview Prep', 'Controls the company-specific interview prep feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'candidate_screening', 'AI Candidate Screening', 'Controls the AI candidate screening feature', true, 'enterprise', NOW(), NOW()),
  (gen_random_uuid(), 'kpi_dashboard', 'Team KPI Dashboard', 'Controls the team KPI dashboard feature', true, 'enterprise', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;
