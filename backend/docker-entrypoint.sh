#!/bin/sh
set -e

echo "Running database migrations..."

# Attempt migrate deploy. If it fails with P3009 (failed migration on record),
# auto-resolve the offending migration and retry.
if ! OUTPUT=$(npx prisma migrate deploy 2>&1); then
  echo "$OUTPUT"

  if echo "$OUTPUT" | grep -q "P3009"; then
    echo ""
    echo "⚠️  P3009: Detected a previously failed migration — auto-resolving..."

    # Extract the migration name from: "The `<name>` migration started at ..."
    FAILED_NAME=$(echo "$OUTPUT" | grep "migration started at" | head -1 | sed 's/.*The `//;s/` migration.*//')

    if [ -n "$FAILED_NAME" ]; then
      echo "   Marking as rolled-back: $FAILED_NAME"
      npx prisma migrate resolve --rolled-back "$FAILED_NAME" || true

      echo ""
      echo "✅ Retrying prisma migrate deploy..."
      npx prisma migrate deploy
    else
      echo "❌ Could not extract failed migration name. Exiting."
      exit 1
    fi
  else
    echo "❌ Migration failed with a non-P3009 error. Exiting."
    exit 1
  fi
else
  echo "$OUTPUT"
fi

echo "Seeding database..."
npx prisma db seed || echo "Seed failed (non-fatal) — app will start anyway."

exec node dist/src/main.js
