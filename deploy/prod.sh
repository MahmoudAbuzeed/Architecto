#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# prod.sh — one entrypoint for debugging Architecto PRODUCTION (read-only by default).
#
# Everything here uses the local AWS CLI identity (account 390926054705, us-east-1).
# No credentials live in this file or in CLAUDE.md — DATABASE_URL etc. are pulled
# from Secrets Manager `architecto/prod` at call time and never printed.
#
#   deploy/prod.sh status                 # service / tasks / target health / live image → git sha
#   deploy/prod.sh logs   [--since 15m] [grep-pattern]   # app logs, health-check noise removed
#   deploy/prod.sh errors [--since 1h]    # only level>=40 (warn/error) lines, pretty-printed
#   deploy/prod.sh requests [--since 15m] # one line per HTTP request: status method url ms
#   deploy/prod.sh events                 # ECS service events (deploy / scaling / task churn)
#   deploy/prod.sh deploys                # task-def revisions + ECR tags (which commit is live)
#   deploy/prod.sh health                 # curl /api/health through the public ALB
#   deploy/prod.sh secret-keys            # key NAMES in architecto/prod (values never shown)
#   deploy/prod.sh secret-get KEY         # print ONE secret value (asks for confirmation)
#
#   deploy/prod.sh tunnel                 # open localhost:15432 → RDS via the SSM bastion (starts it if stopped)
#   deploy/prod.sh tunnel-status          # is the tunnel up? bastion state?
#   deploy/prod.sh tunnel-stop [--stop-bastion]   # close the tunnel (and optionally stop the bastion to save $)
#   deploy/prod.sh psql [--rw] [psql args…]   # psql against prod; READ-ONLY transaction by default
#   deploy/prod.sh sql "SELECT …"         # shorthand for: psql -c "…"
#
#   deploy/prod.sh bastion-up             # create/start the SSM-only bastion (t4g.nano, no SSH, no ingress)
#   deploy/prod.sh bastion-stop           # stop the bastion instance (EBS-only cost while stopped)
#   deploy/prod.sh bastion-down           # terminate the bastion + remove its SG/IAM role + RDS ingress rule
#   deploy/prod.sh install-ssm-plugin     # install session-manager-plugin into ~/.local/bin (no sudo)
#   deploy/prod.sh db-open | db-close     # LEGACY fallback: make RDS public + allow your IP (prefer tunnel)
#
# psql/sql pick the route automatically: tunnel if it is up, else a direct connection
# (works only after db-open). PROD_PSQL_URL=… overrides the secret lookup entirely.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail
export AWS_PAGER=""
export PATH="$HOME/.local/bin:$PATH"   # session-manager-plugin lives here when installed by this script

REGION="${AWS_REGION:-us-east-1}"
CLUSTER="architecto-cluster"
SERVICE="architecto-backend-svc"
TASK_FAMILY="architecto-backend"
LOG_GROUP="/ecs/architecto"
SECRET_ID="architecto/prod"
ECR_REPO="architecto-backend"
TG_NAME="architecto-backend-tg"
API_URL="https://api.archeticto.com/api"

RDS_ID="architecto-db"
RDS_HOST="architecto-db.cg9a8qkaw0ft.us-east-1.rds.amazonaws.com"
RDS_SG_ID="sg-00f40f1c975f28421"
VPC_ID="vpc-0b826b79b3bb4f7e8"
BASTION_SUBNET_ID="subnet-0760f0779175ba033"   # default VPC, us-east-1a, public (same as the old box)
BASTION_NAME="architecto-bastion"
BASTION_SG_NAME="architecto-bastion-sg"
BASTION_ROLE="architecto-bastion-ssm"
BASTION_TYPE="t4g.nano"
AMI_PARAM="/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64"

# 15432 on purpose: local dev Postgres already uses 5433 (docker) and 5432.
TUNNEL_PORT="${PROD_TUNNEL_PORT:-15432}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TUNNEL_PID_FILE="$SCRIPT_DIR/.tunnel.pid"
TUNNEL_LOG="$SCRIPT_DIR/.tunnel.log"

need() { command -v "$1" >/dev/null 2>&1 || { echo "ERROR: '$1' is required" >&2; exit 1; }; }
need aws; need jq

usage() { sed -n '2,34p' "$0" | sed 's/^# \{0,1\}//'; exit "${1:-0}"; }
confirm() { read -r -p "$1 [y/N] " ok; [ "$ok" = "y" ] || { echo "aborted"; exit 1; }; }

# Parse an optional "--since <dur>" (default given by caller) out of "$@"; leaves the rest in REST.
parse_since() {
  SINCE="$1"; shift; REST=()
  while [ $# -gt 0 ]; do
    case "$1" in
      --since) SINCE="$2"; shift 2 ;;
      --since=*) SINCE="${1#--since=}"; shift ;;
      *) REST+=("$1"); shift ;;
    esac
  done
}

# Raw CloudWatch lines for the app (drops the ALB health-check spam).
raw_logs() {
  aws logs tail "$LOG_GROUP" --since "$SINCE" --format short --region "$REGION" \
    | grep -v 'ELB-HealthChecker' || true
}

# Strip the "<ts> " prefix that --format short adds so jq gets pure JSON.
json_only() { sed -E 's/^[0-9T:.+-]+[Z]? //' | grep '^{' || true; }

# ───────────────────────────── observability ─────────────────────────────────

cmd_status() {
  echo "── ECS service ($CLUSTER / $SERVICE)"
  aws ecs describe-services --cluster "$CLUSTER" --services "$SERVICE" --region "$REGION" \
    --query 'services[0].{status:status,desired:desiredCount,running:runningCount,pending:pendingCount,taskDef:taskDefinition,rollout:deployments[0].rolloutState,rolloutReason:deployments[0].rolloutStateReason,deployedAt:deployments[0].createdAt}' \
    --output table
  echo "── Live image → commit"
  local image sha
  image=$(aws ecs describe-task-definition --task-definition "$TASK_FAMILY" --region "$REGION" \
    --query 'taskDefinition.containerDefinitions[0].image' --output text)
  sha="${image##*:}"
  echo "   $image"
  if git -C "$SCRIPT_DIR/.." cat-file -e "$sha^{commit}" 2>/dev/null; then
    git -C "$SCRIPT_DIR/.." log -1 --format='   %h %ad %s' --date=short "$sha"
  else
    echo "   (sha $sha not in local git — run git fetch)"
  fi
  echo "── Target health (ALB → tasks)"
  local tg
  tg=$(aws elbv2 describe-target-groups --names "$TG_NAME" --region "$REGION" \
    --query 'TargetGroups[0].TargetGroupArn' --output text)
  aws elbv2 describe-target-health --target-group-arn "$tg" --region "$REGION" \
    --query 'TargetHealthDescriptions[].{target:Target.Id,state:TargetHealth.State,reason:TargetHealth.Reason}' \
    --output table
  echo "── Running tasks"
  local tasks
  tasks=$(aws ecs list-tasks --cluster "$CLUSTER" --service-name "$SERVICE" --region "$REGION" --query 'taskArns' --output text)
  [ -n "$tasks" ] && aws ecs describe-tasks --cluster "$CLUSTER" --tasks $tasks --region "$REGION" --output json \
    | jq -r '.tasks[] | "   \(.taskArn|split("/")|last)  \(.lastStatus)  rev=\(.taskDefinitionArn|split(":")|last)  az=\(.availabilityZone)  started=\(.startedAt)"'
  echo "── RDS"
  aws rds describe-db-instances --db-instance-identifier "$RDS_ID" --region "$REGION" \
    --query 'DBInstances[0].{status:DBInstanceStatus,class:DBInstanceClass,public:PubliclyAccessible,multiAZ:MultiAZ,storageGB:AllocatedStorage}' \
    --output table
}

cmd_logs() {
  parse_since 15m "$@"
  if [ ${#REST[@]} -gt 0 ]; then
    raw_logs | grep -iE -- "${REST[*]}" || true
  else
    raw_logs
  fi
}

cmd_errors() {
  parse_since 1h "$@"
  # pino levels: 30 info, 40 warn, 50 error, 60 fatal
  raw_logs | json_only | jq -r 'select((.level // 30) >= 40)
    | "\(.time | . / 1000 | todate) [\(if .level>=50 then "ERROR" else "WARN" end)] \(.req.method // "") \(.req.url // "") \(.res.statusCode // "") \(.msg // "") \(.err.message // .err // "" | tostring | .[0:300])"' 2>/dev/null || true
}

cmd_requests() {
  parse_since 15m "$@"
  raw_logs | json_only | jq -r 'select(.req != null)
    | "\(.time | . / 1000 | todate) \(.res.statusCode // "-") \(.req.method) \(.req.url) \(.responseTime // "-")ms"' 2>/dev/null || true
}

cmd_events() {
  aws ecs describe-services --cluster "$CLUSTER" --services "$SERVICE" --region "$REGION" \
    --query 'services[0].events[:25].[createdAt,message]' --output text
}

cmd_deploys() {
  echo "── Task-definition revisions (newest first)"
  aws ecs list-task-definitions --family-prefix "$TASK_FAMILY" --sort DESC --max-items 5 --region "$REGION" \
    --query 'taskDefinitionArns' --output json | jq -r '.[] | "   " + (split("/")|last)'
  echo "── ECR images (newest first; tag = git sha)"
  aws ecr describe-images --repository-name "$ECR_REPO" --region "$REGION" \
    --query 'sort_by(imageDetails[?imageTags],&imagePushedAt) | reverse(@)[:6].{pushed:imagePushedAt,tags:join(`,`,imageTags)}' \
    --output table
  echo "── GitHub Actions (needs: gh auth login)"
  gh run list --repo MahmoudAbuzeed/Architecto --workflow deploy-backend.yml -L 5 2>/dev/null \
    || echo "   gh not authenticated — https://github.com/MahmoudAbuzeed/Architecto/actions"
}

cmd_health() {
  curl -sS -w '\nHTTP %{http_code} in %{time_total}s\n' "$API_URL/health"
}

cmd_secret_keys() {
  aws secretsmanager get-secret-value --secret-id "$SECRET_ID" --region "$REGION" \
    --query SecretString --output text | jq -r 'keys[]'
}

cmd_secret_get() {
  local key="${1:-}"
  [ -n "$key" ] || { echo "usage: prod.sh secret-get KEY" >&2; exit 1; }
  confirm "Print the PROD value of '$key' to this terminal?"
  aws secretsmanager get-secret-value --secret-id "$SECRET_ID" --region "$REGION" \
    --query SecretString --output text | jq -r --arg k "$key" '.[$k] // "(missing)"'
}

# ───────────────────────────── bastion (SSM-only) ────────────────────────────
# A t4g.nano in the RDS VPC with NO inbound rules and NO key pair. Reached only
# through AWS Systems Manager (outbound 443 from the instance), so nothing is exposed.

bastion_lookup() {   # prints "<instance-id> <state>" or nothing
  aws ec2 describe-instances --region "$REGION" \
    --filters "Name=tag:Name,Values=$BASTION_NAME" "Name=instance-state-name,Values=pending,running,stopping,stopped" \
    --query 'Reservations[].Instances[].[InstanceId,State.Name]' --output text | head -1
}

bastion_wait_ssm() {  # $1 = instance id
  echo "   waiting for SSM agent on $1 ..."
  for _ in $(seq 1 40); do
    local ping
    ping=$(aws ssm describe-instance-information --region "$REGION" \
      --filters "Key=InstanceIds,Values=$1" --query 'InstanceInformationList[0].PingStatus' --output text 2>/dev/null || true)
    [ "$ping" = "Online" ] && { echo "   SSM: Online"; return 0; }
    sleep 5
  done
  echo "ERROR: instance $1 never registered with SSM (check its IAM profile / outbound internet)" >&2
  return 1
}

bastion_ensure_running() {  # sets BASTION_ID; starts a stopped bastion
  local line id state
  line=$(bastion_lookup)
  [ -n "$line" ] || { echo "ERROR: no bastion named '$BASTION_NAME'. Create it with: deploy/prod.sh bastion-up" >&2; exit 1; }
  id=${line%%[[:space:]]*}; state=${line##*[[:space:]]}
  if [ "$state" = "stopped" ] || [ "$state" = "stopping" ]; then
    echo "   bastion $id is $state → starting (≈40s)"
    [ "$state" = "stopping" ] && aws ec2 wait instance-stopped --instance-ids "$id" --region "$REGION"
    aws ec2 start-instances --instance-ids "$id" --region "$REGION" >/dev/null
    aws ec2 wait instance-running --instance-ids "$id" --region "$REGION"
  elif [ "$state" = "pending" ]; then
    aws ec2 wait instance-running --instance-ids "$id" --region "$REGION"
  fi
  BASTION_ID="$id"
}

cmd_bastion_up() {
  echo "── IAM role/profile $BASTION_ROLE"
  if ! aws iam get-role --role-name "$BASTION_ROLE" >/dev/null 2>&1; then
    aws iam create-role --role-name "$BASTION_ROLE" --description "Architecto DB bastion (SSM only)" \
      --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}' >/dev/null
    aws iam attach-role-policy --role-name "$BASTION_ROLE" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
    echo "   created role"
  fi
  if ! aws iam get-instance-profile --instance-profile-name "$BASTION_ROLE" >/dev/null 2>&1; then
    aws iam create-instance-profile --instance-profile-name "$BASTION_ROLE" >/dev/null
    aws iam add-role-to-instance-profile --instance-profile-name "$BASTION_ROLE" --role-name "$BASTION_ROLE"
    echo "   created instance profile; waiting for IAM propagation"; sleep 12
  fi

  echo "── Security group $BASTION_SG_NAME (no inbound rules)"
  local sg
  sg=$(aws ec2 describe-security-groups --region "$REGION" \
    --filters "Name=group-name,Values=$BASTION_SG_NAME" "Name=vpc-id,Values=$VPC_ID" \
    --query 'SecurityGroups[0].GroupId' --output text 2>/dev/null || echo None)
  if [ -z "$sg" ] || [ "$sg" = "None" ]; then
    sg=$(aws ec2 create-security-group --region "$REGION" --vpc-id "$VPC_ID" \
      --group-name "$BASTION_SG_NAME" --description "Architecto DB bastion - SSM only, no ingress" \
      --tag-specifications "ResourceType=security-group,Tags=[{Key=Name,Value=$BASTION_SG_NAME},{Key=Project,Value=architecto}]" \
      --query GroupId --output text)
    echo "   created $sg"
  fi
  echo "── RDS ingress: allow $sg → $RDS_SG_ID :5432"
  aws ec2 authorize-security-group-ingress --region "$REGION" --group-id "$RDS_SG_ID" \
    --ip-permissions "IpProtocol=tcp,FromPort=5432,ToPort=5432,UserIdGroupPairs=[{GroupId=$sg,Description=architecto-bastion}]" >/dev/null 2>&1 \
    && echo "   added" || echo "   already present"

  echo "── Instance $BASTION_NAME ($BASTION_TYPE, Amazon Linux 2023 arm64)"
  local line id
  line=$(bastion_lookup)
  if [ -n "$line" ]; then
    echo "   exists: $line"
    bastion_ensure_running
  else
    local ami
    ami=$(aws ssm get-parameter --region "$REGION" --name "$AMI_PARAM" --query 'Parameter.Value' --output text)
    id=$(aws ec2 run-instances --region "$REGION" \
      --image-id "$ami" --instance-type "$BASTION_TYPE" \
      --subnet-id "$BASTION_SUBNET_ID" --security-group-ids "$sg" --associate-public-ip-address \
      --iam-instance-profile "Name=$BASTION_ROLE" \
      --metadata-options "HttpTokens=required,HttpEndpoint=enabled" \
      --block-device-mappings '[{"DeviceName":"/dev/xvda","Ebs":{"VolumeSize":8,"VolumeType":"gp3","DeleteOnTermination":true}}]' \
      --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$BASTION_NAME},{Key=Project,Value=architecto},{Key=ManagedBy,Value=deploy/prod.sh}]" \
      --query 'Instances[0].InstanceId' --output text)
    echo "   launched $id"
    aws ec2 wait instance-running --instance-ids "$id" --region "$REGION"
    BASTION_ID="$id"
  fi
  bastion_wait_ssm "$BASTION_ID"
  echo "✅ bastion ready: $BASTION_ID   → next: deploy/prod.sh tunnel"
}

cmd_bastion_stop() {
  local line id
  line=$(bastion_lookup); [ -n "$line" ] || { echo "no bastion"; return; }
  id=${line%%[[:space:]]*}
  tunnel_is_up && cmd_tunnel_stop
  aws ec2 stop-instances --instance-ids "$id" --region "$REGION" >/dev/null
  echo "stopping $id (EBS-only cost while stopped; 'tunnel' restarts it on demand)"
}

cmd_bastion_down() {
  confirm "Terminate the bastion and delete its SG, IAM role and the RDS ingress rule?"
  local line id sg
  tunnel_is_up && cmd_tunnel_stop
  line=$(bastion_lookup)
  if [ -n "$line" ]; then
    id=${line%%[[:space:]]*}
    aws ec2 terminate-instances --instance-ids "$id" --region "$REGION" >/dev/null
    echo "   terminating $id ..."; aws ec2 wait instance-terminated --instance-ids "$id" --region "$REGION"
  fi
  sg=$(aws ec2 describe-security-groups --region "$REGION" \
    --filters "Name=group-name,Values=$BASTION_SG_NAME" "Name=vpc-id,Values=$VPC_ID" \
    --query 'SecurityGroups[0].GroupId' --output text 2>/dev/null || echo None)
  if [ -n "$sg" ] && [ "$sg" != "None" ]; then
    aws ec2 revoke-security-group-ingress --region "$REGION" --group-id "$RDS_SG_ID" \
      --ip-permissions "IpProtocol=tcp,FromPort=5432,ToPort=5432,UserIdGroupPairs=[{GroupId=$sg}]" >/dev/null 2>&1 || true
    aws ec2 delete-security-group --group-id "$sg" --region "$REGION" && echo "   deleted $sg (+ RDS ingress rule)"
  fi
  aws iam remove-role-from-instance-profile --instance-profile-name "$BASTION_ROLE" --role-name "$BASTION_ROLE" 2>/dev/null || true
  aws iam delete-instance-profile --instance-profile-name "$BASTION_ROLE" 2>/dev/null || true
  aws iam detach-role-policy --role-name "$BASTION_ROLE" --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore 2>/dev/null || true
  aws iam delete-role --role-name "$BASTION_ROLE" 2>/dev/null && echo "   deleted IAM role/profile" || true
  echo "✅ bastion removed"
}

cmd_install_ssm_plugin() {
  local tmp; tmp=$(mktemp -d)
  local arch; arch=$(uname -m); [ "$arch" = "arm64" ] && arch=mac_arm64 || arch=mac
  curl -fsSL "https://s3.amazonaws.com/session-manager-downloads/plugin/latest/${arch}/sessionmanager-bundle.zip" -o "$tmp/smp.zip"
  unzip -q -o "$tmp/smp.zip" -d "$tmp"
  mkdir -p "$HOME/.local/bin"
  install -m 755 "$tmp/sessionmanager-bundle/bin/session-manager-plugin" "$HOME/.local/bin/session-manager-plugin"
  rm -rf "$tmp"
  echo "installed: $("$HOME/.local/bin/session-manager-plugin" --version)  → ~/.local/bin (make sure it is on PATH)"
}

# ───────────────────────────── tunnel ────────────────────────────────────────

tunnel_is_up() {
  [ -f "$TUNNEL_PID_FILE" ] && kill -0 "$(cat "$TUNNEL_PID_FILE")" 2>/dev/null && nc -z localhost "$TUNNEL_PORT" 2>/dev/null
}

cmd_tunnel() {
  need nc
  command -v session-manager-plugin >/dev/null 2>&1 || { echo "ERROR: session-manager-plugin missing → deploy/prod.sh install-ssm-plugin" >&2; exit 1; }
  if tunnel_is_up; then echo "tunnel already up: localhost:$TUNNEL_PORT → $RDS_HOST:5432 (pid $(cat "$TUNNEL_PID_FILE"))"; return; fi
  rm -f "$TUNNEL_PID_FILE"
  if nc -z localhost "$TUNNEL_PORT" 2>/dev/null; then
    echo "ERROR: localhost:$TUNNEL_PORT is already in use by something else (set PROD_TUNNEL_PORT=…)" >&2; exit 1
  fi
  bastion_ensure_running
  bastion_wait_ssm "$BASTION_ID"
  echo "   opening localhost:$TUNNEL_PORT → $RDS_HOST:5432 via $BASTION_ID"
  nohup aws ssm start-session --region "$REGION" --target "$BASTION_ID" \
    --document-name AWS-StartPortForwardingSessionToRemoteHost \
    --parameters "{\"host\":[\"$RDS_HOST\"],\"portNumber\":[\"5432\"],\"localPortNumber\":[\"$TUNNEL_PORT\"]}" \
    >"$TUNNEL_LOG" 2>&1 &
  echo $! > "$TUNNEL_PID_FILE"
  for _ in $(seq 1 30); do
    nc -z localhost "$TUNNEL_PORT" 2>/dev/null && { echo "✅ tunnel up (pid $(cat "$TUNNEL_PID_FILE")). psql/sql now route through it. Close with: deploy/prod.sh tunnel-stop"; return; }
    kill -0 "$(cat "$TUNNEL_PID_FILE")" 2>/dev/null || break
    sleep 1
  done
  echo "ERROR: tunnel did not come up. Log:" >&2; tail -20 "$TUNNEL_LOG" >&2; rm -f "$TUNNEL_PID_FILE"; exit 1
}

cmd_tunnel_stop() {
  if [ -f "$TUNNEL_PID_FILE" ]; then
    local pid; pid=$(cat "$TUNNEL_PID_FILE")
    pkill -P "$pid" 2>/dev/null || true; kill "$pid" 2>/dev/null || true
    rm -f "$TUNNEL_PID_FILE"; echo "tunnel closed"
  else
    echo "no tunnel pid file"
  fi
  if [ "${1:-}" = "--stop-bastion" ]; then
    local line; line=$(bastion_lookup)
    [ -n "$line" ] && aws ec2 stop-instances --instance-ids "${line%%[[:space:]]*}" --region "$REGION" >/dev/null && echo "bastion stopping"
  fi
}

cmd_tunnel_status() {
  if tunnel_is_up; then echo "tunnel: UP  localhost:$TUNNEL_PORT → $RDS_HOST:5432 (pid $(cat "$TUNNEL_PID_FILE"))"; else echo "tunnel: down"; fi
  local line; line=$(bastion_lookup)
  if [ -n "$line" ]; then echo "bastion: $line"; else echo "bastion: none (deploy/prod.sh bastion-up)"; fi
  echo "rds public: $(aws rds describe-db-instances --db-instance-identifier "$RDS_ID" --region "$REGION" --query 'DBInstances[0].PubliclyAccessible' --output text)"
}

# ───────────────────────────── database ──────────────────────────────────────

cmd_db_open()  { "$SCRIPT_DIR/rds-allow-dbeaver.sh" open; }
cmd_db_close() { "$SCRIPT_DIR/rds-allow-dbeaver.sh" close; }

# Resolve the connection string without echoing it. Prefers a dedicated read-only
# URL if one has been added to the secret (DATABASE_URL_READONLY), else the app URL.
# When the tunnel is up, host:port is rewritten to localhost:$TUNNEL_PORT.
db_url() {
  local url
  if [ -n "${PROD_PSQL_URL:-}" ]; then
    url="$PROD_PSQL_URL"
  else
    url=$(aws secretsmanager get-secret-value --secret-id "$SECRET_ID" --region "$REGION" \
      --query SecretString --output text \
      | jq -r '.DATABASE_URL_READONLY // .DATABASE_URL' \
      | sed -E 's/[?&](connection_limit|pool_timeout|schema)=[^&]*//g; s/\?&/?/; s/\?$//')
  fi
  if tunnel_is_up; then
    url=$(echo "$url" | sed -E "s#@[^/@:]+(:[0-9]+)?/#@localhost:${TUNNEL_PORT}/#")
  fi
  echo "$url"
}

cmd_psql() {
  need psql
  local rw=0
  if [ "${1:-}" = "--rw" ]; then rw=1; shift; fi
  local url; url="$(db_url)"
  [ -n "$url" ] && [ "$url" != "null" ] || { echo "ERROR: no DATABASE_URL in secret" >&2; exit 1; }
  local route="direct"
  if tunnel_is_up; then route="tunnel"; elif [ -z "${PROD_PSQL_URL:-}" ]; then
    local pub; pub=$(aws rds describe-db-instances --db-instance-identifier "$RDS_ID" --region "$REGION" --query 'DBInstances[0].PubliclyAccessible' --output text 2>/dev/null || echo unknown)
    [ "$pub" = "True" ] || echo "⚠️  RDS is private and no tunnel is up — run: deploy/prod.sh tunnel   (or legacy: db-open)" >&2
  fi
  echo "→ $(echo "$url" | sed -E 's#://[^@]+@#://***@#')  (route: $route, mode: $([ $rw = 1 ] && echo READ-WRITE || echo read-only))" >&2
  if [ $rw = 1 ]; then
    confirm "READ-WRITE against PRODUCTION. Continue?"
    PGCONNECT_TIMEOUT=10 psql "$url" "$@"
  else
    # Server-side guard: any INSERT/UPDATE/DELETE/DDL fails with "cannot execute … in a read-only transaction".
    PGOPTIONS='-c default_transaction_read_only=on -c statement_timeout=60000' PGCONNECT_TIMEOUT=10 psql "$url" "$@"
  fi
}

cmd_sql() {
  [ -n "${1:-}" ] || { echo "usage: prod.sh sql \"SELECT …\"" >&2; exit 1; }
  cmd_psql -X -c "$1"
}

case "${1:-}" in
  status)             shift; cmd_status "$@" ;;
  logs)               shift; cmd_logs "$@" ;;
  errors)             shift; cmd_errors "$@" ;;
  requests)           shift; cmd_requests "$@" ;;
  events)             shift; cmd_events "$@" ;;
  deploys)            shift; cmd_deploys "$@" ;;
  health)             shift; cmd_health "$@" ;;
  secret-keys)        shift; cmd_secret_keys "$@" ;;
  secret-get)         shift; cmd_secret_get "$@" ;;
  tunnel)             shift; cmd_tunnel "$@" ;;
  tunnel-stop)        shift; cmd_tunnel_stop "$@" ;;
  tunnel-status)      shift; cmd_tunnel_status "$@" ;;
  bastion-up)         shift; cmd_bastion_up "$@" ;;
  bastion-stop)       shift; cmd_bastion_stop "$@" ;;
  bastion-down)       shift; cmd_bastion_down "$@" ;;
  install-ssm-plugin) shift; cmd_install_ssm_plugin "$@" ;;
  db-open)            shift; cmd_db_open "$@" ;;
  db-close)           shift; cmd_db_close "$@" ;;
  psql)               shift; cmd_psql "$@" ;;
  sql)                shift; cmd_sql "$@" ;;
  -h|--help|help|"")  usage 0 ;;
  *) echo "unknown command: $1" >&2; usage 1 ;;
esac
