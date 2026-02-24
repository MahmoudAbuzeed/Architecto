#!/usr/bin/env bash
# Open or close RDS for DBeaver from your current IP.
# Usage: ./rds-allow-dbeaver.sh open | close
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"
[ -f "$SCRIPT_DIR/.rds-output" ] && source "$SCRIPT_DIR/.rds-output"

RDS_ID="${RDS_INSTANCE_ID:-architecto-db}"
SG_ID="${RDS_SG_ID:-sg-00f40f1c975f28421}"

open_access() {
  MY_IP=$(curl -s https://checkip.amazonaws.com)
  echo "Your IP: $MY_IP"
  aws rds modify-db-instance --db-instance-identifier "$RDS_ID" --publicly-accessible --apply-immediately --region "$AWS_REGION" --output text 2>/dev/null || true
  aws ec2 authorize-security-group-ingress --group-id "$SG_ID" --protocol tcp --port 5432 --cidr "${MY_IP}/32" --region "$AWS_REGION" 2>/dev/null || echo "Rule may already exist."
  echo "RDS is being set to publicly accessible. Wait 2-5 min, then connect from DBeaver."
  echo "Host: ${RDS_ENDPOINT:-architecto-db.cg9a8qkaw0ft.us-east-1.rds.amazonaws.com} Port: 5432 DB: ${RDS_DB_NAME:-ai_architect} User: ${RDS_USERNAME:-architect}"
}

close_access() {
  MY_IP=$(curl -s https://checkip.amazonaws.com)
  echo "Revoking $MY_IP and setting RDS to private..."
  aws ec2 revoke-security-group-ingress --group-id "$SG_ID" --protocol tcp --port 5432 --cidr "${MY_IP}/32" --region "$AWS_REGION" 2>/dev/null || true
  aws rds modify-db-instance --db-instance-identifier "$RDS_ID" --no-publicly-accessible --apply-immediately --region "$AWS_REGION" --output text 2>/dev/null || true
  echo "Done. RDS will become private in a few minutes."
}

case "${1:-}" in
  open)  open_access ;;
  close) close_access ;;
  *)     echo "Usage: $0 open | close"; exit 1 ;;
esac
