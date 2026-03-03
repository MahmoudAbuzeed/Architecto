#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma migrate deploy

echo "Seeding database..."
npx prisma db seed || echo "Seed failed (non-fatal) — app will start anyway."

exec node dist/src/main.js
