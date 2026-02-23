#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

echo "=== Creating ECR Repository ==="

# Create repository (ignore if exists)
aws ecr create-repository \
  --repository-name "${APP_NAME}-backend" \
  --region "$AWS_REGION" \
  --image-scanning-configuration scanOnPush=false \
  --encryption-configuration encryptionType=AES256 \
  2>/dev/null || echo "Repository already exists."

# Set lifecycle policy to keep only last 5 images (save storage costs)
aws ecr put-lifecycle-policy \
  --repository-name "${APP_NAME}-backend" \
  --region "$AWS_REGION" \
  --lifecycle-policy-text '{
    "rules": [{
      "rulePriority": 1,
      "description": "Keep only 5 images",
      "selection": {
        "tagStatus": "any",
        "countType": "imageCountMoreThan",
        "countNumber": 5
      },
      "action": { "type": "expire" }
    }]
  }'

ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${APP_NAME}-backend"
echo ""
echo "=== ECR Repository Ready ==="
echo "URI: ${ECR_URI}"
echo ""
echo "To build and push, run: ./deploy/deploy.sh"
