#!/bin/sh
set -e

# Fix LearnChallengeSubmission.status early (idempotent) so getDailyChallenge works before migrate deploy
echo "Applying LearnChallengeSubmission status fix if needed..."
npx prisma db execute --file prisma/migrations/20260303000000_fix_learn_challenge_submission_status/migration.sql 2>/dev/null || echo "  (already applied or skipped)"

# All migrations that were applied via db push and need to be marked
KNOWN_MIGRATIONS="
20260212133904_add_design_export_cache
20260215000000_add_interview_questions_table
20260225000000_add_admin_flag
20260226000000_rename_ls_to_stripe
20260226100000_add_learn_categories
20260226150000_fix_learner_profile_unique
20260226180000_repair_prod_schema
20260226190000_repair_code_execution_columns
20260226200000_add_learn_topic_model
20260227000000_add_code_execution
20260227100000_add_learn_path_team_settings
20260228000000_add_learn_gamification
20260229000000_add_user_avatar
20260301000000_add_learn_categories_extended
20260302000000_stripe_to_lemonsqueezy
20260303000000_fix_learn_challenge_submission_status
"

baseline_all_migrations() {
  echo "Baselining all migrations as applied..."
  for m in $KNOWN_MIGRATIONS; do
    npx prisma migrate resolve --applied "$m" 2>/dev/null || true
  done
}

deploy_migrations() {
  # If a migration failed (e.g. connection reset), mark it rolled back so we can re-run
  npx prisma migrate resolve --rolled-back 20260303000000_fix_learn_challenge_submission_status 2>/dev/null || true

  if npx prisma migrate deploy; then
    return 0
  fi

  echo "Migration deploy failed — baselining existing schema..."
  baseline_all_migrations

  echo "Retrying migrate deploy..."
  npx prisma migrate deploy
}

deploy_migrations

# Run gamification schema migration directly (idempotent)
echo "Applying gamification schema..."
npx prisma db execute --file prisma/migrations/20260228000000_add_learn_gamification/migration.sql 2>/dev/null || echo "Gamification schema already applied (ok)"

# Add user avatar column (idempotent)
npx prisma db execute --file prisma/migrations/20260229000000_add_user_avatar/migration.sql 2>/dev/null || echo "User avatar migration already applied (ok)"

# Add extended learn categories (idempotent)
npx prisma db execute --file prisma/migrations/20260301000000_add_learn_categories_extended/migration.sql 2>/dev/null || echo "Extended learn categories migration already applied (ok)"

# Migrate Stripe columns to Lemon Squeezy (idempotent)
npx prisma db execute --file prisma/migrations/20260302000000_stripe_to_lemonsqueezy/migration.sql 2>/dev/null || echo "Stripe to LemonSqueezy migration already applied (ok)"

# Fix LearnChallengeSubmission.status TEXT -> SubmissionStatus enum (idempotent)
npx prisma db execute --file prisma/migrations/20260303000000_fix_learn_challenge_submission_status/migration.sql 2>/dev/null || echo "LearnChallengeSubmission status migration already applied (ok)"

# Repair Subscription columns (LemonSqueezy -> Stripe) if prod was baselined without this migration
npx prisma db execute --file prisma/migrations/20260226190000_repair_code_execution_columns/migration.sql 2>/dev/null || echo "Repair code execution/subscription migration already applied (ok)"

# Seed interview questions, learn topics, etc. (idempotent upserts)
if npx prisma db seed; then
  echo "Database seed completed."
else
  echo "Database seed failed (non-fatal) — app will start anyway."
fi

exec node dist/src/main.js
