#!/usr/bin/env bash
# Push values from backend/.env.prod to AWS Secrets Manager (architecto/prod)
# and force a new ECS deployment so running tasks pick up the new values.
#
# Usage:
#   ./deploy/rotate-secrets.sh                 # push secrets + force redeploy
#   ./deploy/rotate-secrets.sh --no-redeploy   # push only, don't touch ECS
#   ./deploy/rotate-secrets.sh --dry-run       # show which keys would be sent
#
# Requires: aws CLI, python3, jq, and AWS creds in the shell env.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${ENV_FILE:-$REPO_ROOT/backend/.env.prod}"
SECRET_ID="${SECRET_ID:-architecto/prod}"
AWS_REGION="${AWS_REGION:-us-east-1}"
ECS_CLUSTER="${ECS_CLUSTER:-architecto-cluster}"
ECS_SERVICE="${ECS_SERVICE:-architecto-backend-svc}"

REDEPLOY=1
DRY_RUN=0
for arg in "$@"; do
  case "$arg" in
    --no-redeploy) REDEPLOY=0 ;;
    --dry-run)     DRY_RUN=1 ;;
    -h|--help)
      sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *) echo "Unknown arg: $arg" >&2; exit 2 ;;
  esac
done

[ -f "$ENV_FILE" ] || { echo "ERROR: $ENV_FILE not found" >&2; exit 1; }
command -v aws >/dev/null || { echo "ERROR: aws CLI not in PATH" >&2; exit 1; }
command -v python3 >/dev/null || { echo "ERROR: python3 not in PATH" >&2; exit 1; }

TMP_JSON="$(mktemp -t architecto-rotate.XXXXXX.json)"
trap 'rm -f "$TMP_JSON"' EXIT
chmod 600 "$TMP_JSON"

# Keys that live in Secrets Manager. Must match the list in deploy/setup-ecs.sh
# and the secret's JSON keys. Keep these two lists in sync.
SENSITIVE_KEYS=(
  DATABASE_URL
  JWT_PRIVATE_KEY JWT_PUBLIC_KEY JWT_SECRET
  ANTHROPIC_API_KEY
  GOOGLE_CLIENT_SECRET GOOGLE_TTS_API_KEY
  AZURE_SPEECH_KEY AZURE_SPEECH_REGION
  LEMONSQUEEZY_API_KEY LEMONSQUEEZY_WEBHOOK_SECRET
  PAYMOB_SECRET_KEY PAYMOB_PUBLIC_KEY PAYMOB_HMAC_SECRET
  PAYMOB_PRO_INTEGRATION_ID PAYMOB_PROPLUS_INTEGRATION_ID PAYMOB_TEAM_INTEGRATION_ID
  PAYMOB_TOPUP_SMALL_INTEGRATION_ID PAYMOB_TOPUP_MEDIUM_INTEGRATION_ID PAYMOB_TOPUP_LARGE_INTEGRATION_ID
  SMTP_PASS
  AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
  SENTRY_DSN
  NEW_RELIC_LICENSE_KEY
)

SENSITIVE_CSV="$(IFS=,; echo "${SENSITIVE_KEYS[*]}")"

ENV_FILE="$ENV_FILE" SENSITIVE_CSV="$SENSITIVE_CSV" OUT="$TMP_JSON" python3 - <<'PY'
import json, os, re, pathlib, sys

env_file = pathlib.Path(os.environ['ENV_FILE'])
sensitive = os.environ['SENSITIVE_CSV'].split(',')
out = pathlib.Path(os.environ['OUT'])

env = {}
for raw in env_file.read_text().splitlines():
    line = raw.rstrip('\r')
    if not line or line.lstrip().startswith('#'):
        continue
    m = re.match(r'^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$', line)
    if not m:
        continue
    k, v = m.group(1), m.group(2)
    if len(v) >= 2 and ((v[0] == v[-1] == '"') or (v[0] == v[-1] == "'")):
        v = v[1:-1]
    env[k] = v

payload = {k: env[k] for k in sensitive if env.get(k, '') != ''}
missing = [k for k in sensitive if k not in env]
empty   = [k for k in sensitive if k in env and env[k] == '']

out.write_text(json.dumps(payload, indent=2))
print(f"keys_included={len(payload)}", file=sys.stderr)
print(f"included={sorted(payload.keys())}", file=sys.stderr)
if missing:
    print(f"WARN: missing from env file (will not overwrite in secret): {missing}", file=sys.stderr)
if empty:
    print(f"WARN: empty in env file (will not overwrite in secret): {empty}", file=sys.stderr)
PY

if [ "$DRY_RUN" = "1" ]; then
  echo "--- Dry run: payload summary ---"
  python3 -c "import json,sys; d=json.load(open('$TMP_JSON')); print('keys:', list(d))"
  exit 0
fi

echo "Pushing new version to Secrets Manager ($SECRET_ID)..."
VERSION_ID=$(aws secretsmanager put-secret-value \
  --secret-id "$SECRET_ID" \
  --secret-string "file://$TMP_JSON" \
  --region "$AWS_REGION" \
  --query "VersionId" --output text)
echo "  new VersionId: $VERSION_ID"

if [ "$REDEPLOY" = "0" ]; then
  echo "Skipping ECS redeploy (--no-redeploy). Running tasks will keep old values"
  echo "until the next deploy or task restart."
  exit 0
fi

echo "Forcing new ECS deployment on $ECS_CLUSTER/$ECS_SERVICE..."
aws ecs update-service \
  --cluster "$ECS_CLUSTER" \
  --service "$ECS_SERVICE" \
  --force-new-deployment \
  --region "$AWS_REGION" \
  --query "service.deployments[0].{taskDef:taskDefinition,rollout:rolloutState}" \
  --output json

echo "Waiting for service to stabilize..."
aws ecs wait services-stable \
  --cluster "$ECS_CLUSTER" \
  --services "$ECS_SERVICE" \
  --region "$AWS_REGION"
echo "Service is stable. Rotation complete."
