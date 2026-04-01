#!/bin/bash
# PostgreSQL automated backup script
# Usage: Run via cron (e.g., daily at 2 AM):
#   0 2 * * * /path/to/backup-postgres.sh >> /var/log/pg-backup.log 2>&1
#
# Required env vars:
#   PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE
#   BACKUP_DIR (default: /backups)
#   BACKUP_RETENTION_DAYS (default: 30)
#   AWS_S3_BACKUP_BUCKET (optional — upload to S3)

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/backups}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="pg_backup_${PGDATABASE}_${TIMESTAMP}.sql.gz"
FILEPATH="${BACKUP_DIR}/${FILENAME}"

mkdir -p "$BACKUP_DIR"

echo "[$(date)] Starting backup of ${PGDATABASE}..."

# Create compressed backup
pg_dump \
  --host="$PGHOST" \
  --port="${PGPORT:-5432}" \
  --username="$PGUSER" \
  --dbname="$PGDATABASE" \
  --format=custom \
  --compress=9 \
  --no-owner \
  --no-privileges \
  > "$FILEPATH"

FILESIZE=$(du -h "$FILEPATH" | cut -f1)
echo "[$(date)] Backup created: ${FILENAME} (${FILESIZE})"

# Upload to S3 if configured
if [ -n "${AWS_S3_BACKUP_BUCKET:-}" ]; then
  aws s3 cp "$FILEPATH" "s3://${AWS_S3_BACKUP_BUCKET}/postgres/${FILENAME}" --quiet
  echo "[$(date)] Uploaded to s3://${AWS_S3_BACKUP_BUCKET}/postgres/${FILENAME}"
fi

# Clean up old local backups
DELETED=$(find "$BACKUP_DIR" -name "pg_backup_*.sql.gz" -mtime +${RETENTION_DAYS} -delete -print | wc -l)
echo "[$(date)] Deleted ${DELETED} backups older than ${RETENTION_DAYS} days"

echo "[$(date)] Backup complete"
