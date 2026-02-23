#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Fix: API 403/404 were being replaced by index.html (so frontend got HTML
# instead of JSON). We add a viewer-request function that rewrites SPA paths
# to /index.html, then remove CustomErrorResponses so API errors pass through.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

FUNCTION_NAME="${APP_NAME}-spa-rewrite"
FUNCTION_CODE="$SCRIPT_DIR/cloudfront-functions/spa-rewrite.js"

if [ ! -f "$SCRIPT_DIR/.frontend-output" ]; then
  echo "ERROR: Run setup-frontend.sh first."
  exit 1
fi
source "$SCRIPT_DIR/.frontend-output"

echo "=== CloudFront: fix API 403/404 returning HTML ==="

# Create or update the function
if aws cloudfront describe-function --name "$FUNCTION_NAME" --query "ETag" --output text 2>/dev/null; then
  echo "Updating function $FUNCTION_NAME..."
  ETag=$(aws cloudfront describe-function --name "$FUNCTION_NAME" --query "ETag" --output text)
  aws cloudfront update-function \
    --name "$FUNCTION_NAME" \
    --function-config "Comment=Rewrite SPA paths to /index.html,Runtime=cloudfront-js-1.0" \
    --function-code "fileb://$FUNCTION_CODE" \
    --if-match "$ETag" \
    --query "ETag" --output text
else
  echo "Creating function $FUNCTION_NAME..."
  aws cloudfront create-function \
    --name "$FUNCTION_NAME" \
    --function-config "Comment=Rewrite SPA paths to /index.html,Runtime=cloudfront-js-1.0" \
    --function-code "fileb://$FUNCTION_CODE" \
    --query "ETag" --output text
fi

# Publish the function
echo "Publishing function..."
ETag=$(aws cloudfront describe-function --name "$FUNCTION_NAME" --query "ETag" --output text)
aws cloudfront publish-function --name "$FUNCTION_NAME" --if-match "$ETag" --query "FunctionSummary.ETag" --output text

# Function ARN (use account and name; CloudFront uses published version when associated)
FUNCTION_ARN="arn:aws:cloudfront::${AWS_ACCOUNT_ID}:function/${FUNCTION_NAME}"

# Get current distribution config
echo "Updating distribution $DIST_ID..."
CF_ETag=$(aws cloudfront get-distribution-config --id "$DIST_ID" --query "ETag" --output text)
aws cloudfront get-distribution-config --id "$DIST_ID" --query "DistributionConfig" > "/tmp/cf-dist-config-${APP_NAME}.json"

# Add FunctionAssociations to DefaultCacheBehavior and remove CustomErrorResponses (using jq)
jq --arg arn "$FUNCTION_ARN" '
  .DefaultCacheBehavior.FunctionAssociations = {
    "Quantity": 1,
    "Items": [{ "EventType": "viewer-request", "FunctionARN": $arn }]
  } |
  .CustomErrorResponses = { "Quantity": 0, "Items": [] }
' "/tmp/cf-dist-config-${APP_NAME}.json" > "/tmp/cf-dist-config-${APP_NAME}-new.json"

aws cloudfront update-distribution \
  --id "$DIST_ID" \
  --distribution-config "file:///tmp/cf-dist-config-${APP_NAME}-new.json" \
  --if-match "$CF_ETag" \
  --query "Distribution.{Id:Id,Status:Status}" --output table

echo ""
echo "Done. CloudFront will deploy in 5–15 min. API 403/404 will now return JSON; SPA routes still load via the rewrite."
echo "If you still see HTML for start interview, the backend may be returning 403 (e.g. plan limit) or 404 — check backend logs."
echo ""
