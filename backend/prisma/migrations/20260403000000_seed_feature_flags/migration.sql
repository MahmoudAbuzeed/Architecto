-- Seed default feature flags (idempotent — skips if key already exists)

INSERT INTO "FeatureFlag" ("id", "key", "label", "description", "enabled", "category", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'learn', 'Learning Module', 'Controls the learning module feature', true, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'interview', 'Interview Mode', 'Controls the interview mode feature', true, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'gallery', 'Public Gallery', 'Controls the public gallery feature', true, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'teams', 'Team Collaboration', 'Controls the team collaboration feature', true, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'analyze', 'Architecture Analysis', 'Controls the architecture analysis feature', true, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'cicd', 'CI/CD Integration', 'Controls the ci/cd integration feature', false, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'analytics', 'Analytics Features', 'Controls the analytics features feature', false, 'modules', NOW(), NOW()),
  (gen_random_uuid(), 'career_paths', 'Career Paths', 'Controls the career paths feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'leaderboard', 'Leaderboard', 'Controls the leaderboard feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'referrals', 'Referral System', 'Controls the referral system feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'templates', 'Template Gallery', 'Controls the template gallery feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'whiteboard', 'Team Whiteboard', 'Controls the team whiteboard feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'daily_challenges', 'Daily Challenges', 'Controls the daily challenges feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'certificates', 'Certificate Generation', 'Controls the certificate generation feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'enterprise', 'Enterprise Accounts', 'Controls the enterprise accounts feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'mock_interview', 'Mock Interview Tracks', 'Controls the mock interview tracks feature', true, 'features', NOW(), NOW()),
  (gen_random_uuid(), 'email_notifications', 'Email Notifications', 'Controls the email notifications feature', true, 'features', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;
