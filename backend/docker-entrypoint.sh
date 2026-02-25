#!/bin/sh
set -e

deploy_migrations() {
  npx prisma migrate deploy
}

# Production: always use migrate deploy.
# Local (PRISMA_USE_DB_PUSH=true): try migrate deploy; if it fails (e.g. P3005 schema not empty
# or existing data), baseline pre-Stripe migrations then run migrate deploy again.
if [ "$PRISMA_USE_DB_PUSH" = "true" ]; then
  if ! deploy_migrations; then
    # Mark migrations already reflected in the DB as applied so deploy can run the rest.
    npx prisma migrate resolve --applied 20260212133904_add_design_export_cache 2>/dev/null || true
    npx prisma migrate resolve --applied 20260215000000_add_interview_questions_table 2>/dev/null || true
    npx prisma migrate resolve --applied 20260225000000_add_admin_flag 2>/dev/null || true
    deploy_migrations
  fi
else
  deploy_migrations
fi

exec node dist/src/main.js
