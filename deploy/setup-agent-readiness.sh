#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Bring the production CloudFront distribution to parity with frontend/nginx.conf
# for agent-readiness (isitagentready.com audit). Adds:
#
#   1. Link response headers + Vary: Accept on the homepage (RFC 8288)
#   2. Accept: text/markdown content negotiation (/ → /index.md)
#   3. OAuth/OIDC discovery docs at /.well-known/openid-configuration,
#      /.well-known/oauth-authorization-server, /.well-known/oauth-protected-resource
#      proxied to the backend discovery controller
#   4. JWKS at /.well-known/jwks.json proxied to the backend
#
# Idempotent: re-running after success is a no-op. Follows the pattern of
# deploy/fix-cloudfront-api-errors.sh.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

if [ ! -f "$SCRIPT_DIR/.frontend-output" ]; then
  echo "ERROR: Run setup-frontend.sh first (no .frontend-output found)."
  exit 1
fi
source "$SCRIPT_DIR/.frontend-output"

command -v jq >/dev/null || { echo "ERROR: jq required"; exit 1; }

SPA_FN_NAME="${APP_NAME}-spa-rewrite"
DISCOVERY_FN_NAME="${APP_NAME}-discovery-rewrite"
SPA_FN_CODE="$SCRIPT_DIR/cloudfront-functions/spa-rewrite.js"
DISCOVERY_FN_CODE="$SCRIPT_DIR/cloudfront-functions/discovery-rewrite.js"
LINK_POLICY_NAME="${APP_NAME}-agent-link-headers"
MD_POLICY_NAME="${APP_NAME}-markdown-mime"

echo "=== Agent-Readiness CloudFront Update ==="

# ─── 1. CloudFront Functions ─────────────────────────────────────────────────

upsert_function() {
  local name="$1" code_path="$2" comment="$3"
  if aws cloudfront describe-function --name "$name" --query "ETag" --output text 2>/dev/null >/dev/null; then
    local etag
    etag=$(aws cloudfront describe-function --name "$name" --query "ETag" --output text)
    aws cloudfront update-function \
      --name "$name" \
      --function-config "Comment=${comment},Runtime=cloudfront-js-1.0" \
      --function-code "fileb://${code_path}" \
      --if-match "$etag" \
      --query "ETag" --output text >/dev/null
    echo "Updated function: $name"
  else
    aws cloudfront create-function \
      --name "$name" \
      --function-config "Comment=${comment},Runtime=cloudfront-js-1.0" \
      --function-code "fileb://${code_path}" \
      --query "ETag" --output text >/dev/null
    echo "Created function: $name"
  fi
  # Publish the DEVELOPMENT stage so the function can be associated.
  local etag_pub
  etag_pub=$(aws cloudfront describe-function --name "$name" --query "ETag" --output text)
  aws cloudfront publish-function --name "$name" --if-match "$etag_pub" \
    --query "FunctionSummary.Name" --output text >/dev/null
  echo "Published function: $name"
}

upsert_function "$SPA_FN_NAME" "$SPA_FN_CODE" "SPA rewrite + markdown-for-agents negotiation"
upsert_function "$DISCOVERY_FN_NAME" "$DISCOVERY_FN_CODE" "Rewrite /.well-known/oauth+oidc paths to backend routes"

SPA_FN_ARN="arn:aws:cloudfront::${AWS_ACCOUNT_ID}:function/${SPA_FN_NAME}"
DISCOVERY_FN_ARN="arn:aws:cloudfront::${AWS_ACCOUNT_ID}:function/${DISCOVERY_FN_NAME}"

# ─── 2. Response Headers Policies ────────────────────────────────────────────

get_policy_id() {
  local name="$1"
  aws cloudfront list-response-headers-policies --type custom \
    --query "ResponseHeadersPolicyList.Items[?ResponseHeadersPolicy.ResponseHeadersPolicyConfig.Name=='${name}'].ResponseHeadersPolicy.Id | [0]" \
    --output text 2>/dev/null || echo "None"
}

# RFC 8288 allows multiple link-values in one Link header via commas — simpler and
# avoids any quirks with repeated same-named custom headers in CloudFront.
LINK_HEADER_VALUE='</.well-known/api-catalog>; rel="api-catalog", </api/docs>; rel="service-doc"; type="text/html", </api/docs-json>; rel="service-desc"; type="application/json", </health>; rel="status"; type="application/json", </.well-known/oauth-protected-resource>; rel="oauth-protected-resource", </.well-known/mcp/server-card.json>; rel="mcp-server-card", </.well-known/agent-skills/index.json>; rel="agent-skills"'

LINK_POLICY_ID=$(get_policy_id "$LINK_POLICY_NAME")
LINK_POLICY_CONFIG=$(jq -n \
  --arg name "$LINK_POLICY_NAME" \
  --arg link "$LINK_HEADER_VALUE" \
  '{
    Name: $name,
    Comment: "Agent-discovery Link headers + Vary: Accept for /",
    CustomHeadersConfig: {
      Quantity: 2,
      Items: [
        { Header: "Link", Value: $link, Override: true },
        { Header: "Vary", Value: "Accept", Override: true }
      ]
    }
  }')

if [ "$LINK_POLICY_ID" = "None" ] || [ -z "$LINK_POLICY_ID" ]; then
  LINK_POLICY_ID=$(aws cloudfront create-response-headers-policy \
    --response-headers-policy-config "$LINK_POLICY_CONFIG" \
    --query "ResponseHeadersPolicy.Id" --output text)
  echo "Created response-headers-policy: $LINK_POLICY_NAME ($LINK_POLICY_ID)"
else
  ETAG=$(aws cloudfront get-response-headers-policy --id "$LINK_POLICY_ID" --query "ETag" --output text)
  aws cloudfront update-response-headers-policy \
    --id "$LINK_POLICY_ID" --if-match "$ETAG" \
    --response-headers-policy-config "$LINK_POLICY_CONFIG" \
    --query "ResponseHeadersPolicy.Id" --output text >/dev/null
  echo "Updated response-headers-policy: $LINK_POLICY_NAME ($LINK_POLICY_ID)"
fi

MD_POLICY_ID=$(get_policy_id "$MD_POLICY_NAME")
MD_POLICY_CONFIG=$(jq -n --arg name "$MD_POLICY_NAME" '{
  Name: $name,
  Comment: "Force text/markdown Content-Type + X-Markdown-Tokens on /index.md",
  CustomHeadersConfig: {
    Quantity: 4,
    Items: [
      { Header: "Content-Type",      Value: "text/markdown; charset=utf-8", Override: true },
      { Header: "X-Markdown-Tokens", Value: "true",                          Override: true },
      { Header: "Cache-Control",     Value: "public, max-age=300",           Override: true },
      { Header: "Vary",              Value: "Accept",                        Override: true }
    ]
  }
}')

if [ "$MD_POLICY_ID" = "None" ] || [ -z "$MD_POLICY_ID" ]; then
  MD_POLICY_ID=$(aws cloudfront create-response-headers-policy \
    --response-headers-policy-config "$MD_POLICY_CONFIG" \
    --query "ResponseHeadersPolicy.Id" --output text)
  echo "Created response-headers-policy: $MD_POLICY_NAME ($MD_POLICY_ID)"
else
  ETAG=$(aws cloudfront get-response-headers-policy --id "$MD_POLICY_ID" --query "ETag" --output text)
  aws cloudfront update-response-headers-policy \
    --id "$MD_POLICY_ID" --if-match "$ETAG" \
    --response-headers-policy-config "$MD_POLICY_CONFIG" \
    --query "ResponseHeadersPolicy.Id" --output text >/dev/null
  echo "Updated response-headers-policy: $MD_POLICY_NAME ($MD_POLICY_ID)"
fi

# ─── 3. Distribution mutation ────────────────────────────────────────────────

echo "Fetching current distribution config for $DIST_ID..."
DIST_ETAG=$(aws cloudfront get-distribution-config --id "$DIST_ID" --query "ETag" --output text)
aws cloudfront get-distribution-config --id "$DIST_ID" --query "DistributionConfig" \
  > "/tmp/${APP_NAME}-cf-current.json"

# Build the new behaviors and apply. Five new behaviors:
#   /index.md                                   → s3-frontend  (markdown policy)
#   /.well-known/openid-configuration            → alb-backend  (discovery rewrite)
#   /.well-known/oauth-authorization-server      → alb-backend  (discovery rewrite)
#   /.well-known/oauth-protected-resource        → alb-backend  (discovery rewrite)
#   /.well-known/jwks.json                       → alb-backend  (discovery rewrite)
#
# Plus: attach LINK_POLICY_ID to DefaultCacheBehavior; keep SPA_FN_ARN on its viewer-request.

jq \
  --arg spaArn "$SPA_FN_ARN" \
  --arg discArn "$DISCOVERY_FN_ARN" \
  --arg linkPolicy "$LINK_POLICY_ID" \
  --arg mdPolicy "$MD_POLICY_ID" \
'
def disc_behavior(pat):
  {
    PathPattern: pat,
    TargetOriginId: "alb-backend",
    TrustedSigners:  { Enabled: false, Quantity: 0 },
    TrustedKeyGroups: { Enabled: false, Quantity: 0 },
    ViewerProtocolPolicy: "redirect-to-https",
    AllowedMethods: {
      Quantity: 3,
      Items: ["GET", "HEAD", "OPTIONS"],
      CachedMethods: { Quantity: 2, Items: ["GET", "HEAD"] }
    },
    SmoothStreaming: false,
    Compress: true,
    LambdaFunctionAssociations: { Quantity: 0 },
    FunctionAssociations: {
      Quantity: 1,
      Items: [{ EventType: "viewer-request", FunctionARN: $discArn }]
    },
    FieldLevelEncryptionId: "",
    GrpcConfig: { Enabled: false },
    ForwardedValues: {
      QueryString: false,
      Cookies: { Forward: "none" },
      Headers: { Quantity: 3, Items: ["Accept", "Origin", "Host"] },
      QueryStringCacheKeys: { Quantity: 0 }
    },
    MinTTL: 0, DefaultTTL: 300, MaxTTL: 300
  };

def md_behavior:
  {
    PathPattern: "/index.md",
    TargetOriginId: "s3-frontend",
    TrustedSigners:  { Enabled: false, Quantity: 0 },
    TrustedKeyGroups: { Enabled: false, Quantity: 0 },
    ViewerProtocolPolicy: "redirect-to-https",
    AllowedMethods: {
      Quantity: 2,
      Items: ["GET", "HEAD"],
      CachedMethods: { Quantity: 2, Items: ["GET", "HEAD"] }
    },
    SmoothStreaming: false,
    Compress: true,
    LambdaFunctionAssociations: { Quantity: 0 },
    FunctionAssociations: { Quantity: 0 },
    FieldLevelEncryptionId: "",
    GrpcConfig: { Enabled: false },
    ForwardedValues: {
      QueryString: false,
      Cookies: { Forward: "none" },
      Headers: { Quantity: 0 },
      QueryStringCacheKeys: { Quantity: 0 }
    },
    MinTTL: 0, DefaultTTL: 300, MaxTTL: 300,
    ResponseHeadersPolicyId: $mdPolicy
  };

# 1. Attach LINK policy + ensure spa-rewrite is the viewer-request on default.
.DefaultCacheBehavior.ResponseHeadersPolicyId = $linkPolicy
| .DefaultCacheBehavior.FunctionAssociations = {
    Quantity: 1,
    Items: [{ EventType: "viewer-request", FunctionARN: $spaArn }]
  }

# 2. Remove any previously-added behaviors with the same PathPatterns so re-runs are clean.
| .CacheBehaviors.Items = (
    (.CacheBehaviors.Items // [])
    | map(select(
        .PathPattern != "/index.md"
        and .PathPattern != "/.well-known/openid-configuration"
        and .PathPattern != "/.well-known/oauth-authorization-server"
        and .PathPattern != "/.well-known/oauth-protected-resource"
        and .PathPattern != "/.well-known/jwks.json"
      ))
  )

# 3. Prepend the new behaviors BEFORE /api/* so specific paths match first.
| .CacheBehaviors.Items = (
    [
      md_behavior,
      disc_behavior("/.well-known/openid-configuration"),
      disc_behavior("/.well-known/oauth-authorization-server"),
      disc_behavior("/.well-known/oauth-protected-resource"),
      disc_behavior("/.well-known/jwks.json")
    ]
    + .CacheBehaviors.Items
  )
| .CacheBehaviors.Quantity = (.CacheBehaviors.Items | length)
' "/tmp/${APP_NAME}-cf-current.json" > "/tmp/${APP_NAME}-cf-new.json"

echo "Applying distribution update..."
aws cloudfront update-distribution \
  --id "$DIST_ID" \
  --distribution-config "file:///tmp/${APP_NAME}-cf-new.json" \
  --if-match "$DIST_ETAG" \
  --query "Distribution.{Id:Id,Status:Status}" --output table

# ─── 4. Invalidate edge cache ────────────────────────────────────────────────

echo "Creating cache invalidation for /* ..."
aws cloudfront create-invalidation \
  --distribution-id "$DIST_ID" \
  --paths "/*" \
  --query "Invalidation.{Id:Id,Status:Status}" --output table

echo ""
echo "=== Done ==="
echo "CloudFront will finish propagating in 5–15 minutes. Then verify:"
echo "  curl -I https://${FRONTEND_URL#https://}/"
echo "  curl -H 'Accept: text/markdown' https://${FRONTEND_URL#https://}/ -i"
echo "  curl -s https://${FRONTEND_URL#https://}/.well-known/openid-configuration | jq ."
echo "  curl -s https://${FRONTEND_URL#https://}/.well-known/oauth-authorization-server | jq ."
echo "  curl -s https://${FRONTEND_URL#https://}/.well-known/oauth-protected-resource | jq ."
echo "  curl -s https://${FRONTEND_URL#https://}/.well-known/jwks.json | jq ."
