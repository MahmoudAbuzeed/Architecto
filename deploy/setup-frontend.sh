#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/env.sh"

# Load ECS outputs for ALB DNS
if [ ! -f "$SCRIPT_DIR/.ecs-output" ]; then
  echo "ERROR: Run setup-ecs.sh first."
  exit 1
fi
source "$SCRIPT_DIR/.ecs-output"

echo "=== Setting Up Frontend (S3 + CloudFront) ==="

BUCKET_NAME="${APP_NAME}-frontend-$(echo "$AWS_ACCOUNT_ID" | tail -c 7)"

# ──── S3 Bucket ────────────────────────────────────────────────

if aws s3api head-bucket --bucket "$BUCKET_NAME" --region "$AWS_REGION" 2>/dev/null; then
  echo "S3 bucket exists: $BUCKET_NAME"
else
  if [ "$AWS_REGION" = "us-east-1" ]; then
    aws s3api create-bucket --bucket "$BUCKET_NAME" --region "$AWS_REGION"
  else
    aws s3api create-bucket --bucket "$BUCKET_NAME" --region "$AWS_REGION" \
      --create-bucket-configuration LocationConstraint="$AWS_REGION"
  fi
  echo "Created S3 bucket: $BUCKET_NAME"
fi

# Block public access (CloudFront will use OAC)
aws s3api put-public-access-block --bucket "$BUCKET_NAME" \
  --public-access-block-configuration \
  "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true" \
  --region "$AWS_REGION"

# ──── CloudFront OAC ──────────────────────────────────────────

OAC_NAME="${APP_NAME}-oac"
OAC_ID=$(aws cloudfront list-origin-access-controls \
  --query "OriginAccessControlList.Items[?Name=='${OAC_NAME}'].Id | [0]" --output text 2>/dev/null || echo "None")

if [ "$OAC_ID" = "None" ] || [ -z "$OAC_ID" ]; then
  OAC_ID=$(aws cloudfront create-origin-access-control \
    --origin-access-control-config "{
      \"Name\": \"${OAC_NAME}\",
      \"Description\": \"OAC for Architecto frontend\",
      \"SigningProtocol\": \"sigv4\",
      \"SigningBehavior\": \"always\",
      \"OriginAccessControlOriginType\": \"s3\"
    }" \
    --query "OriginAccessControl.Id" --output text)
  echo "Created OAC: $OAC_ID"
else
  echo "OAC exists: $OAC_ID"
fi

# ──── CloudFront Distribution ─────────────────────────────────

DIST_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Comment=='${APP_NAME}'].Id | [0]" --output text 2>/dev/null || echo "None")

if [ "$DIST_ID" = "None" ] || [ -z "$DIST_ID" ]; then
  S3_ORIGIN_DOMAIN="${BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com"

  cat > "/tmp/${APP_NAME}-cf-config.json" <<CFEOF
{
  "CallerReference": "${APP_NAME}-$(date +%s)",
  "Comment": "${APP_NAME}",
  "Enabled": true,
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 2,
    "Items": [
      {
        "Id": "s3-frontend",
        "DomainName": "${S3_ORIGIN_DOMAIN}",
        "OriginAccessControlId": "${OAC_ID}",
        "S3OriginConfig": { "OriginAccessIdentity": "" }
      },
      {
        "Id": "alb-backend",
        "DomainName": "${ALB_DNS}",
        "CustomOriginConfig": {
          "HTTPPort": 80,
          "HTTPSPort": 443,
          "OriginProtocolPolicy": "http-only",
          "OriginSslProtocols": { "Quantity": 1, "Items": ["TLSv1.2"] },
          "OriginReadTimeout": 60,
          "OriginKeepaliveTimeout": 5
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "s3-frontend",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["GET", "HEAD"],
      "CachedMethods": { "Quantity": 2, "Items": ["GET", "HEAD"] }
    },
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": { "Forward": "none" }
    },
    "Compress": true,
    "MinTTL": 0,
    "DefaultTTL": 86400,
    "MaxTTL": 31536000
  },
  "CacheBehaviors": {
    "Quantity": 1,
    "Items": [
      {
        "PathPattern": "/api/*",
        "TargetOriginId": "alb-backend",
        "ViewerProtocolPolicy": "redirect-to-https",
        "AllowedMethods": {
          "Quantity": 7,
          "Items": ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"],
          "CachedMethods": { "Quantity": 2, "Items": ["GET", "HEAD"] }
        },
        "ForwardedValues": {
          "QueryString": true,
          "Headers": {
            "Quantity": 4,
            "Items": ["Authorization", "Content-Type", "Origin", "Host"]
          },
          "Cookies": { "Forward": "all" }
        },
        "MinTTL": 0,
        "DefaultTTL": 0,
        "MaxTTL": 0,
        "Compress": true
      }
    ]
  },
  "CustomErrorResponses": {
    "Quantity": 2,
    "Items": [
      {
        "ErrorCode": 403,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 10
      },
      {
        "ErrorCode": 404,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 10
      }
    ]
  },
  "PriceClass": "PriceClass_100",
  "ViewerCertificate": {
    "CloudFrontDefaultCertificate": true
  }
}
CFEOF

  DIST_ID=$(aws cloudfront create-distribution \
    --distribution-config "file:///tmp/${APP_NAME}-cf-config.json" \
    --query "Distribution.Id" --output text)
  echo "Created CloudFront distribution: $DIST_ID"
else
  echo "CloudFront distribution exists: $DIST_ID"
fi

CF_DOMAIN=$(aws cloudfront get-distribution \
  --id "$DIST_ID" \
  --query "Distribution.DomainName" --output text)

# ──── S3 Bucket Policy (allow CloudFront OAC) ─────────────────

cat > "/tmp/${APP_NAME}-bucket-policy.json" <<BPEOF
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "AllowCloudFrontOAC",
    "Effect": "Allow",
    "Principal": { "Service": "cloudfront.amazonaws.com" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::${BUCKET_NAME}/*",
    "Condition": {
      "StringEquals": {
        "AWS:SourceArn": "arn:aws:cloudfront::${AWS_ACCOUNT_ID}:distribution/${DIST_ID}"
      }
    }
  }]
}
BPEOF

aws s3api put-bucket-policy --bucket "$BUCKET_NAME" \
  --policy "file:///tmp/${APP_NAME}-bucket-policy.json"
echo "Updated S3 bucket policy for CloudFront access"

echo ""
echo "=== Frontend Infrastructure Ready ==="
echo "S3 Bucket: ${BUCKET_NAME}"
echo "CloudFront Domain: https://${CF_DOMAIN}"
echo "CloudFront Distribution ID: ${DIST_ID}"
echo ""
echo "Note: CloudFront may take 5-15 minutes to fully deploy."
echo "After deploying frontend files, update FRONTEND_URL in the ECS task definition to: https://${CF_DOMAIN}"

# Save outputs
cat > "$SCRIPT_DIR/.frontend-output" <<EOF
BUCKET_NAME=${BUCKET_NAME}
DIST_ID=${DIST_ID}
CF_DOMAIN=${CF_DOMAIN}
EOF
echo "Saved frontend outputs to deploy/.frontend-output"
