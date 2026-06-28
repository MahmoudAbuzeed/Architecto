#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

# Load RDS outputs
if [ ! -f "$SCRIPT_DIR/.rds-output" ]; then
  echo "ERROR: Run setup-rds.sh first."
  exit 1
fi
source "$SCRIPT_DIR/.rds-output"

ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${APP_NAME}-backend"
DATABASE_URL="postgresql://${RDS_USERNAME}:${RDS_PASSWORD}@${RDS_ENDPOINT}:5432/${RDS_DB_NAME}?schema=public"

echo "=== Setting Up ECS Fargate ==="

# ──── IAM Roles ────────────────────────────────────────────────

# Task execution role (lets ECS pull images and write logs)
EXEC_ROLE_NAME="${APP_NAME}-ecs-exec-role"
EXEC_ROLE_ARN=$(aws iam get-role --role-name "$EXEC_ROLE_NAME" \
  --query "Role.Arn" --output text 2>/dev/null || echo "")

if [ -z "$EXEC_ROLE_ARN" ]; then
  EXEC_ROLE_ARN=$(aws iam create-role \
    --role-name "$EXEC_ROLE_NAME" \
    --assume-role-policy-document '{
      "Version": "2012-10-17",
      "Statement": [{
        "Effect": "Allow",
        "Principal": { "Service": "ecs-tasks.amazonaws.com" },
        "Action": "sts:AssumeRole"
      }]
    }' \
    --query "Role.Arn" --output text)
  aws iam attach-role-policy \
    --role-name "$EXEC_ROLE_NAME" \
    --policy-arn "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
  echo "Created ECS execution role: $EXEC_ROLE_ARN"
else
  echo "ECS execution role exists: $EXEC_ROLE_ARN"
fi

# Inline policy letting the exec role read the prod secret from Secrets Manager.
# Idempotent — put-role-policy overwrites any existing policy with the same name.
aws iam put-role-policy \
  --role-name "$EXEC_ROLE_NAME" \
  --policy-name architecto-secretsmanager-read \
  --policy-document "{
    \"Version\": \"2012-10-17\",
    \"Statement\": [{
      \"Effect\": \"Allow\",
      \"Action\": \"secretsmanager:GetSecretValue\",
      \"Resource\": \"arn:aws:secretsmanager:${AWS_REGION}:${AWS_ACCOUNT_ID}:secret:architecto/prod-*\"
    }]
  }" >/dev/null
echo "Attached architecto-secretsmanager-read policy to $EXEC_ROLE_NAME"

# ──── CloudWatch Log Group ─────────────────────────────────────

LOG_GROUP="/ecs/${APP_NAME}"
aws logs create-log-group --log-group-name "$LOG_GROUP" --region "$AWS_REGION" 2>/dev/null || true
aws logs put-retention-policy --log-group-name "$LOG_GROUP" --retention-in-days 7 --region "$AWS_REGION"
echo "Log group: $LOG_GROUP"

# ──── ECS Cluster ──────────────────────────────────────────────

aws ecs create-cluster --cluster-name "${APP_NAME}-cluster" \
  --region "$AWS_REGION" --capacity-providers FARGATE \
  --default-capacity-provider-strategy capacityProvider=FARGATE,weight=1 \
  >/dev/null 2>&1 || echo "Cluster already exists."
echo "ECS Cluster: ${APP_NAME}-cluster"

# ──── Security Groups ─────────────────────────────────────────

# ALB security group
ALB_SG_NAME="${APP_NAME}-alb-sg"
ALB_SG_ID=$(aws ec2 describe-security-groups \
  --filters "Name=group-name,Values=${ALB_SG_NAME}" "Name=vpc-id,Values=${DEFAULT_VPC}" \
  --query "SecurityGroups[0].GroupId" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")

if [ "$ALB_SG_ID" = "None" ] || [ -z "$ALB_SG_ID" ]; then
  ALB_SG_ID=$(aws ec2 create-security-group \
    --group-name "$ALB_SG_NAME" \
    --description "ALB security group for Architecto" \
    --vpc-id "$DEFAULT_VPC" \
    --query "GroupId" --output text --region "$AWS_REGION")
  aws ec2 authorize-security-group-ingress --group-id "$ALB_SG_ID" \
    --protocol tcp --port 80 --cidr 0.0.0.0/0 --region "$AWS_REGION"
fi
echo "ALB Security Group: $ALB_SG_ID"

# ECS task security group
ECS_SG_NAME="${APP_NAME}-ecs-sg"
ECS_SG_ID=$(aws ec2 describe-security-groups \
  --filters "Name=group-name,Values=${ECS_SG_NAME}" "Name=vpc-id,Values=${DEFAULT_VPC}" \
  --query "SecurityGroups[0].GroupId" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")

if [ "$ECS_SG_ID" = "None" ] || [ -z "$ECS_SG_ID" ]; then
  ECS_SG_ID=$(aws ec2 create-security-group \
    --group-name "$ECS_SG_NAME" \
    --description "ECS tasks security group for Architecto" \
    --vpc-id "$DEFAULT_VPC" \
    --query "GroupId" --output text --region "$AWS_REGION")
  # Allow traffic from ALB
  aws ec2 authorize-security-group-ingress --group-id "$ECS_SG_ID" \
    --protocol tcp --port 3000 --source-group "$ALB_SG_ID" --region "$AWS_REGION"
fi
echo "ECS Security Group: $ECS_SG_ID"

# Allow ECS tasks to reach RDS
aws ec2 authorize-security-group-ingress --group-id "$RDS_SG_ID" \
  --protocol tcp --port 5432 --source-group "$ECS_SG_ID" \
  --region "$AWS_REGION" 2>/dev/null || true

# ──── ALB ──────────────────────────────────────────────────────

# Only use default subnets (one per AZ) to avoid duplicate-AZ errors
SUBNET_IDS=$(aws ec2 describe-subnets \
  --filters "Name=vpc-id,Values=${DEFAULT_VPC}" "Name=default-for-az,Values=true" \
  --query "Subnets[*].SubnetId" --output text --region "$AWS_REGION")

ALB_ARN=$(aws elbv2 describe-load-balancers \
  --names "${APP_NAME}-alb" \
  --query "LoadBalancers[0].LoadBalancerArn" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")

if [ "$ALB_ARN" = "None" ] || [ -z "$ALB_ARN" ]; then
  ALB_ARN=$(aws elbv2 create-load-balancer \
    --name "${APP_NAME}-alb" \
    --subnets $SUBNET_IDS \
    --security-groups "$ALB_SG_ID" \
    --scheme internet-facing \
    --type application \
    --query "LoadBalancers[0].LoadBalancerArn" --output text --region "$AWS_REGION")
  echo "Created ALB: $ALB_ARN"
else
  echo "ALB exists: $ALB_ARN"
fi

ALB_DNS=$(aws elbv2 describe-load-balancers \
  --load-balancer-arns "$ALB_ARN" \
  --query "LoadBalancers[0].DNSName" --output text --region "$AWS_REGION")
echo "ALB DNS: $ALB_DNS"

# Target group
TG_ARN=$(aws elbv2 describe-target-groups \
  --names "${APP_NAME}-backend-tg" \
  --query "TargetGroups[0].TargetGroupArn" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")

if [ "$TG_ARN" = "None" ] || [ -z "$TG_ARN" ]; then
  TG_ARN=$(aws elbv2 create-target-group \
    --name "${APP_NAME}-backend-tg" \
    --protocol HTTP --port 3000 \
    --vpc-id "$DEFAULT_VPC" \
    --target-type ip \
    --health-check-path "/api" \
    --health-check-interval-seconds 30 \
    --health-check-timeout-seconds 10 \
    --healthy-threshold-count 2 \
    --unhealthy-threshold-count 5 \
    --query "TargetGroups[0].TargetGroupArn" --output text --region "$AWS_REGION")
  echo "Created target group: $TG_ARN"
else
  echo "Target group exists: $TG_ARN"
fi

# Listener
LISTENER_ARN=$(aws elbv2 describe-listeners \
  --load-balancer-arn "$ALB_ARN" \
  --query "Listeners[0].ListenerArn" --output text --region "$AWS_REGION" 2>/dev/null || echo "None")

if [ "$LISTENER_ARN" = "None" ] || [ -z "$LISTENER_ARN" ]; then
  aws elbv2 create-listener \
    --load-balancer-arn "$ALB_ARN" \
    --protocol HTTP --port 80 \
    --default-actions Type=forward,TargetGroupArn="$TG_ARN" \
    --region "$AWS_REGION" >/dev/null
  echo "Created HTTP listener"
else
  echo "Listener exists"
fi

# ──── Secrets Manager lookup ───────────────────────────────────

# Sensitive values (DATABASE_URL, JWT keys, API keys, etc.) live in the
# architecto/prod secret. The exec role above has GetSecretValue on it.
# Seed or rotate the secret with: ./deploy/rotate-secrets.sh
SECRET_ARN=$(aws secretsmanager describe-secret \
  --secret-id architecto/prod \
  --region "$AWS_REGION" \
  --query "ARN" --output text 2>/dev/null || echo "")

if [ -z "$SECRET_ARN" ] || [ "$SECRET_ARN" = "None" ]; then
  echo "ERROR: Secrets Manager secret 'architecto/prod' not found in $AWS_REGION."
  echo "Create it first by filling in backend/.env.prod and running:"
  echo "  aws secretsmanager create-secret --name architecto/prod --secret-string file://<json>"
  echo "or see deploy/SECRETS.md for the bootstrap flow."
  exit 1
fi
echo "Secrets Manager secret: $SECRET_ARN"

# ──── Task Definition ──────────────────────────────────────────
# Split: non-sensitive values inline in `environment`, sensitive values
# injected by ECS from Secrets Manager via `secrets`. Keep the SENSITIVE
# list in sync with deploy/rotate-secrets.sh.

# Pass the FRONTEND_URL as empty for now; will update after CloudFront is created
cat > "/tmp/${APP_NAME}-task-def.json" <<TASKDEF
{
  "family": "${APP_NAME}-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "${EXEC_ROLE_ARN}",
  "containerDefinitions": [{
    "name": "${APP_NAME}-backend",
    "image": "${ECR_URI}:latest",
    "essential": true,
    "portMappings": [{ "containerPort": 3000, "protocol": "tcp" }],
    "healthCheck": {
      "command": ["CMD-SHELL", "curl -f http://localhost:3000/api/health || exit 1"],
      "interval": 30,
      "timeout": 10,
      "retries": 5,
      "startPeriod": 120
    },
    "environment": [
      { "name": "JWT_EXPIRATION", "value": "${JWT_EXPIRATION}" },
      { "name": "JWT_REFRESH_EXPIRATION", "value": "${JWT_REFRESH_EXPIRATION}" },
      { "name": "PORT", "value": "3000" },
      { "name": "FRONTEND_URL", "value": "https://${APP_NAME}.cloudfront.net" },
      { "name": "NODE_ENV", "value": "production" },
      { "name": "SMTP_HOST", "value": "${SMTP_HOST}" },
      { "name": "SMTP_PORT", "value": "${SMTP_PORT}" },
      { "name": "SMTP_SECURE", "value": "${SMTP_SECURE}" },
      { "name": "SMTP_USER", "value": "${SMTP_USER}" },
      { "name": "MAIL_FROM", "value": "${MAIL_FROM}" },
      { "name": "MAIL_FROM_NAME", "value": "${MAIL_FROM_NAME}" },
      { "name": "CONTACT_EMAIL", "value": "${CONTACT_EMAIL:-mahmoudabuzeed@archeticto.com}" },
      { "name": "LEMONSQUEEZY_STORE_ID", "value": "${LEMONSQUEEZY_STORE_ID:-}" },
      { "name": "LS_PRO_MONTHLY_VARIANT_ID", "value": "${LS_PRO_MONTHLY_VARIANT_ID:-}" },
      { "name": "LS_PRO_ANNUAL_VARIANT_ID", "value": "${LS_PRO_ANNUAL_VARIANT_ID:-}" },
      { "name": "LS_PROPLUS_MONTHLY_VARIANT_ID", "value": "${LS_PROPLUS_MONTHLY_VARIANT_ID:-}" },
      { "name": "LS_PROPLUS_ANNUAL_VARIANT_ID", "value": "${LS_PROPLUS_ANNUAL_VARIANT_ID:-}" },
      { "name": "LS_TEAM_MONTHLY_VARIANT_ID", "value": "${LS_TEAM_MONTHLY_VARIANT_ID:-}" },
      { "name": "LS_TEAM_ANNUAL_VARIANT_ID", "value": "${LS_TEAM_ANNUAL_VARIANT_ID:-}" },
      { "name": "LS_TOPUP_SMALL_VARIANT_ID", "value": "${LS_TOPUP_SMALL_VARIANT_ID:-}" },
      { "name": "LS_TOPUP_MEDIUM_VARIANT_ID", "value": "${LS_TOPUP_MEDIUM_VARIANT_ID:-}" },
      { "name": "LS_TOPUP_LARGE_VARIANT_ID", "value": "${LS_TOPUP_LARGE_VARIANT_ID:-}" },
      { "name": "NEW_RELIC_NO_CONFIG_FILE", "value": "true" },
      { "name": "NEW_RELIC_APP_NAME", "value": "Architecto Backend" },
      { "name": "NEW_RELIC_LOG_LEVEL", "value": "info" },
      { "name": "NEW_RELIC_APPLICATION_LOGGING_ENABLED", "value": "true" },
      { "name": "NEW_RELIC_APPLICATION_LOGGING_FORWARDING_ENABLED", "value": "true" },
      { "name": "NEW_RELIC_APPLICATION_LOGGING_LOCAL_DECORATING_ENABLED", "value": "false" },
      { "name": "NEW_RELIC_APPLICATION_LOGGING_METRICS_ENABLED", "value": "true" },
      { "name": "NEW_RELIC_DISTRIBUTED_TRACING_ENABLED", "value": "true" }
    ],
    "secrets": [
      { "name": "DATABASE_URL",                 "valueFrom": "${SECRET_ARN}:DATABASE_URL::" },
      { "name": "JWT_PRIVATE_KEY",              "valueFrom": "${SECRET_ARN}:JWT_PRIVATE_KEY::" },
      { "name": "JWT_PUBLIC_KEY",               "valueFrom": "${SECRET_ARN}:JWT_PUBLIC_KEY::" },
      { "name": "JWT_SECRET",                   "valueFrom": "${SECRET_ARN}:JWT_SECRET::" },
      { "name": "ANTHROPIC_API_KEY",            "valueFrom": "${SECRET_ARN}:ANTHROPIC_API_KEY::" },
      { "name": "GOOGLE_CLIENT_SECRET",         "valueFrom": "${SECRET_ARN}:GOOGLE_CLIENT_SECRET::" },
      { "name": "GOOGLE_TTS_API_KEY",           "valueFrom": "${SECRET_ARN}:GOOGLE_TTS_API_KEY::" },
      { "name": "AZURE_SPEECH_KEY",             "valueFrom": "${SECRET_ARN}:AZURE_SPEECH_KEY::" },
      { "name": "AZURE_SPEECH_REGION",          "valueFrom": "${SECRET_ARN}:AZURE_SPEECH_REGION::" },
      { "name": "LEMONSQUEEZY_API_KEY",         "valueFrom": "${SECRET_ARN}:LEMONSQUEEZY_API_KEY::" },
      { "name": "LEMONSQUEEZY_WEBHOOK_SECRET",  "valueFrom": "${SECRET_ARN}:LEMONSQUEEZY_WEBHOOK_SECRET::" },
      { "name": "SMTP_PASS",                    "valueFrom": "${SECRET_ARN}:SMTP_PASS::" },
      { "name": "AWS_ACCESS_KEY_ID",            "valueFrom": "${SECRET_ARN}:AWS_ACCESS_KEY_ID::" },
      { "name": "AWS_SECRET_ACCESS_KEY",        "valueFrom": "${SECRET_ARN}:AWS_SECRET_ACCESS_KEY::" },
      { "name": "NEW_RELIC_LICENSE_KEY",        "valueFrom": "${SECRET_ARN}:NEW_RELIC_LICENSE_KEY::" }
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "${LOG_GROUP}",
        "awslogs-region": "${AWS_REGION}",
        "awslogs-stream-prefix": "backend"
      }
    }
  }]
}
TASKDEF

aws ecs register-task-definition \
  --cli-input-json "file:///tmp/${APP_NAME}-task-def.json" \
  --region "$AWS_REGION" >/dev/null
echo "Registered task definition: ${APP_NAME}-backend"

# ──── ECS Service ──────────────────────────────────────────────

SERVICE_STATUS=$(aws ecs describe-services \
  --cluster "${APP_NAME}-cluster" \
  --services "${APP_NAME}-backend-svc" \
  --query "services[0].status" --output text --region "$AWS_REGION" 2>/dev/null || echo "MISSING")

if [ "$SERVICE_STATUS" = "MISSING" ] || [ "$SERVICE_STATUS" = "INACTIVE" ] || [ "$SERVICE_STATUS" = "None" ]; then
  aws ecs create-service \
    --cluster "${APP_NAME}-cluster" \
    --service-name "${APP_NAME}-backend-svc" \
    --task-definition "${APP_NAME}-backend" \
    --desired-count 1 \
    --launch-type FARGATE \
    --deployment-configuration "deploymentCircuitBreaker={enable=true,rollback=true},maximumPercent=200,minimumHealthyPercent=100" \
    --network-configuration "awsvpcConfiguration={subnets=[$(echo "$SUBNET_IDS" | tr '\t' ',')],securityGroups=[$ECS_SG_ID],assignPublicIp=ENABLED}" \
    --load-balancers "targetGroupArn=${TG_ARN},containerName=${APP_NAME}-backend,containerPort=3000" \
    --region "$AWS_REGION" >/dev/null
  echo "Created ECS service: ${APP_NAME}-backend-svc"
else
  echo "ECS service exists (status: $SERVICE_STATUS)"
fi

echo ""
echo "=== ECS Setup Complete ==="
echo "ALB DNS: http://${ALB_DNS}"
echo "Backend API: http://${ALB_DNS}/api"
echo ""

# Save outputs
cat > "$SCRIPT_DIR/.ecs-output" <<EOF
ALB_ARN=${ALB_ARN}
ALB_DNS=${ALB_DNS}
ALB_SG_ID=${ALB_SG_ID}
ECS_SG_ID=${ECS_SG_ID}
TG_ARN=${TG_ARN}
ECR_URI=${ECR_URI}
EOF
echo "Saved ECS outputs to deploy/.ecs-output"
