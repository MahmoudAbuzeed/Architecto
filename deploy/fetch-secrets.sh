#!/usr/bin/env bash
# Generate the two env files the box compose needs, straight from AWS — so the box
# runs with byte-for-byte the same config as the current ECS service.
#
#   secrets.env  <- Secrets Manager `architecto/prod` (sensitive: DATABASE_URL, JWT keys, ...)
#   box.env      <- live ECS task definition `environment` block (non-sensitive plaintext)
#
# Run this ON THE BOX. Requires:
#   - awscli v2 and jq installed
#   - an EC2 instance role (or env creds) with:
#       secretsmanager:GetSecretValue on architecto/prod-*
#       ecs:DescribeTaskDefinition
#
# Re-run any time prod config changes (e.g. after ./deploy/rotate-secrets.sh), then
# `docker compose -f docker-compose.box.yml up -d` to pick up the new values.
set -euo pipefail

AWS_REGION="${AWS_REGION:-us-east-1}"
SECRET_ID="${SECRET_ID:-architecto/prod}"
TASK_DEF="${TASK_DEF:-architecto-backend}"
OUT_DIR="$(cd "$(dirname "$0")" && pwd)"

command -v jq >/dev/null || { echo "ERROR: jq is required (apt-get install -y jq)"; exit 1; }

echo "==> Fetching sensitive values from Secrets Manager ($SECRET_ID) ..."
aws secretsmanager get-secret-value \
  --secret-id "$SECRET_ID" \
  --region "$AWS_REGION" \
  --query SecretString --output text \
| jq -r 'to_entries[] | "\(.key)=\(.value)"' \
> "$OUT_DIR/secrets.env"
chmod 600 "$OUT_DIR/secrets.env"
echo "    wrote $OUT_DIR/secrets.env ($(wc -l < "$OUT_DIR/secrets.env") keys)"

echo "==> Copying non-sensitive env from the live ECS task definition ($TASK_DEF) ..."
# This guarantees parity (FRONTEND_URL, SMTP_HOST, JWT_EXPIRATION, LS_* variant ids, etc.)
# with what the Fargate task runs today. If you ever delete the task def, snapshot this
# file first — it becomes the source of truth for the box's plaintext config.
aws ecs describe-task-definition \
  --task-definition "$TASK_DEF" \
  --region "$AWS_REGION" \
  --query 'taskDefinition.containerDefinitions[0].environment' --output json \
| jq -r '.[] | "\(.name)=\(.value)"' \
> "$OUT_DIR/box.env"
chmod 600 "$OUT_DIR/box.env"
echo "    wrote $OUT_DIR/box.env ($(wc -l < "$OUT_DIR/box.env") vars)"

echo ""
echo "Done. Sanity-check DATABASE_URL points at the RDS endpoint:"
echo "  grep '^DATABASE_URL=' $OUT_DIR/secrets.env | sed 's#://.*@#://***@#'"
