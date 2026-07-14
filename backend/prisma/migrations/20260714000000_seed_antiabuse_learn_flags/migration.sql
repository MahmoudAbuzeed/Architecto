-- Seed Learn anti-abuse feature flags (idempotent — skips if key already exists)
-- These gate the off-topic guard and the completed-session lock in the Learn
-- chat. isEnabled() treats a missing row as ON, so absence already fails safe
-- toward protection; this INSERT just makes the rows visible + toggleable in the
-- admin Feature Flags UI without requiring a reseed.

INSERT INTO "FeatureFlag" ("id", "key", "label", "description", "enabled", "category", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'learn_topic_relevance_guard', 'Learn: Off-Topic Message Guard', 'Controls the learn: off-topic message guard feature', true, 'anti_abuse', NOW(), NOW()),
  (gen_random_uuid(), 'learn_post_certificate_lock', 'Learn: Lock Completed Sessions', 'Controls the learn: lock completed sessions feature', true, 'anti_abuse', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;
