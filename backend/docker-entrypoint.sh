#!/bin/sh
set -e

echo "Running database migrations..."

# Auto-resolve failed migrations (P3009) and retry — up to 3 rounds
# in case multiple migrations are recorded as failed.
MAX_RETRIES=3
ATTEMPT=0

while [ $ATTEMPT -lt $MAX_RETRIES ]; do
  ATTEMPT=$((ATTEMPT + 1))

  if OUTPUT=$(npx prisma migrate deploy 2>&1); then
    echo "$OUTPUT"
    break
  fi

  echo "$OUTPUT"

  if echo "$OUTPUT" | grep -q "P3009"; then
    FAILED_NAME=$(echo "$OUTPUT" | grep "migration started at" | head -1 | sed 's/.*The `//;s/` migration.*//')

    if [ -n "$FAILED_NAME" ]; then
      echo ""
      echo "⚠️  P3009 (attempt $ATTEMPT/$MAX_RETRIES): rolling back failed migration: $FAILED_NAME"
      npx prisma migrate resolve --rolled-back "$FAILED_NAME" || true
      echo "✅ Resolved — retrying..."
      echo ""
    else
      echo "❌ Could not extract failed migration name. Exiting."
      exit 1
    fi
  else
    echo "❌ Migration failed with a non-recoverable error. Exiting."
    exit 1
  fi

  if [ $ATTEMPT -eq $MAX_RETRIES ]; then
    echo "❌ Exhausted $MAX_RETRIES retries. Exiting."
    exit 1
  fi
done

echo "Seeding database..."
timeout 60 npx prisma db seed || echo "Seed failed or timed out (non-fatal) — app will start anyway."

if [ -n "$NEW_RELIC_LICENSE_KEY" ]; then
  exec node --require newrelic dist/src/main.js
else
  exec node dist/src/main.js
fi
