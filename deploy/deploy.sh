#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/env.sh"

# ──── Parse args ───────────────────────────────────────────────
DEPLOY_BACKEND=true
DEPLOY_FRONTEND=true

while [[ $# -gt 0 ]]; do
  case $1 in
    --backend-only) DEPLOY_FRONTEND=false; shift ;;
    --frontend-only) DEPLOY_BACKEND=false; shift ;;
    --setup) 
      echo "=== Running Full Infrastructure Setup ==="
      echo ""
      echo "Step 1/4: ECR Repository"
      bash "$SCRIPT_DIR/setup-ecr.sh"
      echo ""
      echo "Step 2/4: RDS PostgreSQL"
      bash "$SCRIPT_DIR/setup-rds.sh"
      echo ""
      echo "Step 3/4: ECS Cluster + ALB + Service"
      bash "$SCRIPT_DIR/setup-ecs.sh"
      echo ""
      echo "Step 4/5: S3 + CloudFront"
      bash "$SCRIPT_DIR/setup-frontend.sh"
      echo ""
      echo "Step 5/5: Security Headers (HSTS/CSP/etc.)"
      bash "$SCRIPT_DIR/setup-security-headers.sh"
      echo ""
      echo "=== Infrastructure setup complete! ==="
      echo "Now run: ./deploy/deploy.sh"
      exit 0
      ;;
    -h|--help)
      echo "Usage: deploy.sh [options]"
      echo ""
      echo "Options:"
      echo "  --setup          Run full infrastructure setup (first time only)"
      echo "  --backend-only   Deploy only the backend"
      echo "  --frontend-only  Deploy only the frontend"
      echo "  -h, --help       Show this help"
      exit 0
      ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

# Load infrastructure outputs
for f in .ecs-output .frontend-output .rds-output; do
  if [ ! -f "$SCRIPT_DIR/$f" ]; then
    echo "ERROR: Missing $f. Run: ./deploy/deploy.sh --setup"
    exit 1
  fi
  source "$SCRIPT_DIR/$f"
done

ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${APP_NAME}-backend"

echo "=== Architecto Deployment ==="
echo ""

# ──── Backend ──────────────────────────────────────────────────

if [ "$DEPLOY_BACKEND" = true ]; then
  echo "── Backend: Build & Push ──"

  # Login to ECR
  aws ecr get-login-password --region "$AWS_REGION" | \
    docker login --username AWS --password-stdin \
    "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

  # Build and push
  echo "Building backend Docker image..."
  docker build -t "${APP_NAME}-backend" "$ROOT_DIR/backend" --platform linux/amd64

  docker tag "${APP_NAME}-backend:latest" "${ECR_URI}:latest"
  docker tag "${APP_NAME}-backend:latest" "${ECR_URI}:$(date +%Y%m%d-%H%M%S)"

  echo "Pushing to ECR..."
  docker push "${ECR_URI}:latest"

  # Update task definition with current frontend URL (custom domain or CloudFront)
  DATABASE_URL="postgresql://${RDS_USERNAME}:${RDS_PASSWORD}@${RDS_ENDPOINT}:5432/${RDS_DB_NAME}?schema=public"
  FRONTEND_URL="${FRONTEND_URL:-https://${CF_DOMAIN}}"

  cat > "/tmp/${APP_NAME}-task-def.json" <<TASKDEF
{
  "family": "${APP_NAME}-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::${AWS_ACCOUNT_ID}:role/${APP_NAME}-ecs-exec-role",
  "containerDefinitions": [{
    "name": "${APP_NAME}-backend",
    "image": "${ECR_URI}:latest",
    "essential": true,
    "portMappings": [{ "containerPort": 3000, "protocol": "tcp" }],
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
      { "name": "LEMONSQUEEZY_API_KEY", "value": "${LEMONSQUEEZY_API_KEY}" },
      { "name": "LEMONSQUEEZY_STORE_ID", "value": "${LEMONSQUEEZY_STORE_ID}" },
      { "name": "LEMONSQUEEZY_WEBHOOK_SECRET", "value": "${LEMONSQUEEZY_WEBHOOK_SECRET:-}" },
      { "name": "LS_PRO_MONTHLY_VARIANT_ID", "value": "${LS_PRO_MONTHLY_VARIANT_ID}" },
      { "name": "LS_PRO_ANNUAL_VARIANT_ID", "value": "${LS_PRO_ANNUAL_VARIANT_ID}" },
      { "name": "LS_PROPLUS_MONTHLY_VARIANT_ID", "value": "${LS_PROPLUS_MONTHLY_VARIANT_ID}" },
      { "name": "LS_PROPLUS_ANNUAL_VARIANT_ID", "value": "${LS_PROPLUS_ANNUAL_VARIANT_ID}" },
      { "name": "LS_TEAM_MONTHLY_VARIANT_ID", "value": "${LS_TEAM_MONTHLY_VARIANT_ID}" },
      { "name": "LS_TEAM_ANNUAL_VARIANT_ID", "value": "${LS_TEAM_ANNUAL_VARIANT_ID}" },
      { "name": "LS_TOPUP_SMALL_VARIANT_ID", "value": "${LS_TOPUP_SMALL_VARIANT_ID}" },
      { "name": "LS_TOPUP_MEDIUM_VARIANT_ID", "value": "${LS_TOPUP_MEDIUM_VARIANT_ID}" },
      { "name": "LS_TOPUP_LARGE_VARIANT_ID", "value": "${LS_TOPUP_LARGE_VARIANT_ID}" },
      { "name": "AWS_ACCESS_KEY_ID", "value": "${AWS_ACCESS_KEY_ID}" },
      { "name": "AWS_SECRET_ACCESS_KEY", "value": "${AWS_SECRET_ACCESS_KEY}" },
      { "name": "AWS_S3_BUCKET", "value": "${AWS_S3_BUCKET}" },
      { "name": "GOOGLE_CLIENT_ID", "value": "${GOOGLE_CLIENT_ID}" },
      { "name": "GOOGLE_CLIENT_SECRET", "value": "${GOOGLE_CLIENT_SECRET}" },
      { "name": "GOOGLE_CALLBACK_URL", "value": "${GOOGLE_CALLBACK_URL}" },
      { "name": "GOOGLE_TTS_API_KEY", "value": "${GOOGLE_TTS_API_KEY}" }
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "/ecs/${APP_NAME}",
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

  echo "Updating ECS service (force new deployment)..."
  aws ecs update-service \
    --cluster "${APP_NAME}-cluster" \
    --service "${APP_NAME}-backend-svc" \
    --task-definition "${APP_NAME}-backend" \
    --force-new-deployment \
    --region "$AWS_REGION" >/dev/null

  echo "Backend deployment started. New task will be live in ~2-3 minutes."
  echo "API: http://${ALB_DNS}/api"
  echo ""
fi

# ──── Frontend ─────────────────────────────────────────────────

if [ "$DEPLOY_FRONTEND" = true ]; then
  echo "── Frontend: Build & Upload ──"

  cd "$ROOT_DIR/frontend"

  # Build frontend (uses relative /api paths — CloudFront routes /api/* to ALB)
  npm run build

  echo "Uploading to S3..."
  aws s3 sync dist/ "s3://${BUCKET_NAME}/" \
    --delete \
    --region "$AWS_REGION"

  # Cache HTML files for short TTL (non-critical, CloudFront invalidation handles freshness)
  aws s3 cp "s3://${BUCKET_NAME}/index.html" "s3://${BUCKET_NAME}/index.html" \
    --cache-control "no-cache, no-store, must-revalidate" \
    --content-type "text/html" \
    --metadata-directive REPLACE \
    --region "$AWS_REGION" 2>/dev/null || true

  echo "Invalidating CloudFront cache..."
  aws cloudfront create-invalidation \
    --distribution-id "$DIST_ID" \
    --paths "/*" \
    --region "$AWS_REGION" >/dev/null

  echo "Frontend deployed to: https://${CF_DOMAIN}"
  echo ""
fi

echo "=== Deployment Complete ==="
echo ""
echo "Frontend: https://${CF_DOMAIN}"
echo "Backend:  http://${ALB_DNS}/api"
echo ""
echo "CloudFront may take a few minutes to propagate changes."
