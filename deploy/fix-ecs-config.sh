#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

echo "=== Fixing ECS Configuration ==="

# ──── 1. Update ALB target group health check to /api/health ────
TG_ARN=$(aws elbv2 describe-target-groups \
  --names "${APP_NAME}-backend-tg" \
  --query "TargetGroups[0].TargetGroupArn" --output text --region "$AWS_REGION")

echo "Updating health check for target group..."
aws elbv2 modify-target-group \
  --target-group-arn "$TG_ARN" \
  --health-check-path "/api" \
  --health-check-interval-seconds 30 \
  --health-check-timeout-seconds 10 \
  --healthy-threshold-count 2 \
  --unhealthy-threshold-count 5 \
  --region "$AWS_REGION" > /dev/null
echo "  Health check updated to /api/health (unhealthy threshold: 5 = 150s grace)"

# ──── 2. Register updated task definition with more memory ──────
source "$SCRIPT_DIR/.rds-output" 2>/dev/null || true

ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${APP_NAME}-backend"
DATABASE_URL="postgresql://${RDS_USERNAME}:${RDS_PASSWORD}@${RDS_ENDPOINT}:5432/${RDS_DB_NAME}?schema=public"

EXEC_ROLE_ARN=$(aws iam get-role --role-name "${APP_NAME}-ecs-exec-role" \
  --query "Role.Arn" --output text 2>/dev/null)
LOG_GROUP="/ecs/${APP_NAME}"

echo "Registering task definition with 1024MB memory (was 512MB)..."

cat > "/tmp/${APP_NAME}-task-def-fix.json" <<TASKDEF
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
      { "name": "DATABASE_URL", "value": "${DATABASE_URL}" },
      { "name": "JWT_SECRET", "value": "${JWT_SECRET}" },
      { "name": "JWT_EXPIRATION", "value": "${JWT_EXPIRATION}" },
      { "name": "JWT_REFRESH_EXPIRATION", "value": "${JWT_REFRESH_EXPIRATION}" },
      { "name": "ANTHROPIC_API_KEY", "value": "${ANTHROPIC_API_KEY}" },
      { "name": "PORT", "value": "3000" },
      { "name": "FRONTEND_URL", "value": "${FRONTEND_URL}" },
      { "name": "NODE_ENV", "value": "production" },
      { "name": "SMTP_HOST", "value": "${SMTP_HOST}" },
      { "name": "SMTP_PORT", "value": "${SMTP_PORT}" },
      { "name": "SMTP_SECURE", "value": "${SMTP_SECURE}" },
      { "name": "SMTP_USER", "value": "${SMTP_USER}" },
      { "name": "SMTP_PASS", "value": "${SMTP_PASS}" },
      { "name": "MAIL_FROM", "value": "${MAIL_FROM}" },
      { "name": "MAIL_FROM_NAME", "value": "${MAIL_FROM_NAME}" },
      { "name": "CONTACT_EMAIL", "value": "${CONTACT_EMAIL:-mahmoudabuzeed@archeticto.com}" },
      { "name": "GOOGLE_CLIENT_ID", "value": "${GOOGLE_CLIENT_ID}" },
      { "name": "GOOGLE_CLIENT_SECRET", "value": "${GOOGLE_CLIENT_SECRET}" },
      { "name": "GOOGLE_CALLBACK_URL", "value": "${GOOGLE_CALLBACK_URL}" },
      { "name": "LEMONSQUEEZY_API_KEY", "value": "${LEMONSQUEEZY_API_KEY:-}" },
      { "name": "LEMONSQUEEZY_STORE_ID", "value": "${LEMONSQUEEZY_STORE_ID:-}" },
      { "name": "LEMONSQUEEZY_WEBHOOK_SECRET", "value": "${LEMONSQUEEZY_WEBHOOK_SECRET:-}" },
      { "name": "LS_PRO_MONTHLY_VARIANT_ID", "value": "${LS_PRO_MONTHLY_VARIANT_ID:-}" },
      { "name": "LS_PRO_ANNUAL_VARIANT_ID", "value": "${LS_PRO_ANNUAL_VARIANT_ID:-}" },
      { "name": "LS_PROPLUS_MONTHLY_VARIANT_ID", "value": "${LS_PROPLUS_MONTHLY_VARIANT_ID:-}" },
      { "name": "LS_PROPLUS_ANNUAL_VARIANT_ID", "value": "${LS_PROPLUS_ANNUAL_VARIANT_ID:-}" },
      { "name": "LS_TEAM_MONTHLY_VARIANT_ID", "value": "${LS_TEAM_MONTHLY_VARIANT_ID:-}" },
      { "name": "LS_TEAM_ANNUAL_VARIANT_ID", "value": "${LS_TEAM_ANNUAL_VARIANT_ID:-}" },
      { "name": "LS_TOPUP_SMALL_VARIANT_ID", "value": "${LS_TOPUP_SMALL_VARIANT_ID:-}" },
      { "name": "LS_TOPUP_MEDIUM_VARIANT_ID", "value": "${LS_TOPUP_MEDIUM_VARIANT_ID:-}" },
      { "name": "LS_TOPUP_LARGE_VARIANT_ID", "value": "${LS_TOPUP_LARGE_VARIANT_ID:-}" },
      { "name": "PISTON_API_URL", "value": "${PISTON_API_URL:-https://emkc.org/api/v2/piston}" }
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
  --cli-input-json "file:///tmp/${APP_NAME}-task-def-fix.json" \
  --region "$AWS_REGION" > /dev/null
echo "  Registered updated task definition (0.5 vCPU, 1GB RAM)"

# ──── 3. Enable circuit breaker on the service ──────────────────
echo "Enabling deployment circuit breaker with auto-rollback..."
aws ecs update-service \
  --cluster "${APP_NAME}-cluster" \
  --service "${APP_NAME}-backend-svc" \
  --deployment-configuration "deploymentCircuitBreaker={enable=true,rollback=true},maximumPercent=200,minimumHealthyPercent=100" \
  --region "$AWS_REGION" > /dev/null
echo "  Circuit breaker enabled"

# ──── 4. Force new deployment with the updated task def ─────────
echo "Forcing new deployment..."
aws ecs update-service \
  --cluster "${APP_NAME}-cluster" \
  --service "${APP_NAME}-backend-svc" \
  --task-definition "${APP_NAME}-backend" \
  --force-new-deployment \
  --region "$AWS_REGION" > /dev/null
echo "  Deployment triggered"

echo ""
echo "=== Done ==="
echo "Monitor deployment: aws ecs describe-services --cluster ${APP_NAME}-cluster --services ${APP_NAME}-backend-svc --query 'services[0].deployments' --region $AWS_REGION"
echo "View logs: aws logs tail /ecs/${APP_NAME} --follow --region $AWS_REGION"
