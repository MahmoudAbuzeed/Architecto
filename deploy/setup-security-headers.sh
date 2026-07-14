#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Attach a CloudFront Response Headers Policy to the S3-origin cache behavior
# combining:
#   - Security headers: HSTS, CSP, X-Frame-Options, X-Content-Type-Options,
#     Referrer-Policy, Permissions-Policy
#   - Agent-discovery Link headers (RFC 8288): api-catalog, service-doc,
#     service-desc, status, oauth-protected-resource, mcp-server-card,
#     agent-skills
#   - Vary: Accept for the markdown-for-agents content negotiation
#
# Production serves static files directly from S3 via CloudFront — nginx.conf
# only applies to the docker-compose path. Without this policy, the production
# site has no security response headers, which drags down trust/reputation
# scores (DNSFilter, ScamAdviser, Norton Safe Web, etc.) and fails basic
# security scanners like Mozilla Observatory and securityheaders.com.
#
# Only applies to the default (S3) behavior. The /api/* behavior keeps the
# headers the backend sets so it can answer with its own CORS/JSON responses.
#
# CloudFront only allows one ResponseHeadersPolicy per cache behavior, so
# this combines what used to be two separate concerns into one policy.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

if [ ! -f "$SCRIPT_DIR/.frontend-output" ]; then
  echo "ERROR: Run setup-frontend.sh first (missing .frontend-output)."
  exit 1
fi
source "$SCRIPT_DIR/.frontend-output"

POLICY_NAME="${APP_NAME}-headers"

# Agent-discovery Link header (RFC 8288). Preserved from the previous
# architecto-agent-link-headers policy so MCP clients and agents continue
# to discover the API catalog, OAuth metadata, and MCP server card.
# Double quotes are JSON-escaped (\") because the value is embedded into a
# heredoc-built JSON string.
LINK_HEADER='</.well-known/api-catalog>; rel=\"api-catalog\", </api/docs>; rel=\"service-doc\"; type=\"text/html\", </api/docs-json>; rel=\"service-desc\"; type=\"application/json\", </health>; rel=\"status\"; type=\"application/json\", </.well-known/oauth-protected-resource>; rel=\"oauth-protected-resource\", </.well-known/mcp/server-card.json>; rel=\"mcp-server-card\", </.well-known/agent-skills/index.json>; rel=\"agent-skills\"'

# ─── Content Security Policy ────────────────────────────────────────────────
# Changes vs frontend/nginx.conf:
#   - script-src adds 'unsafe-inline' — required for the two JSON-LD blocks in
#     index.html (SoftwareApplication + FAQPage). Without it, those scripts
#     are blocked and you lose rich-snippet SEO. Tighten later by computing
#     SHA-256 hashes of the JSON-LD blocks and switching to hash-based CSP.
#   - worker-src 'self' blob:  — Monaco editor + Mermaid workers
#   - object-src 'none'        — block plugins (Flash/Java); improves score
#   - base-uri / form-action   — defense-in-depth, not checked by scanners
# connect-src keeps wss: + https: broad because AI-generated content and
# Sentry hit many endpoints. Narrow later with a fixed allowlist.
# Single-quoted CSP keywords ('self', 'unsafe-inline') don't need JSON-escaping.
CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' data: https://fonts.gstatic.com; media-src 'self' blob: data:; connect-src 'self' wss: https:; worker-src 'self' blob:; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"

# microphone=(self): the app's own voice input (STT dictation + voice mode) needs
# getUserMedia. An empty allowlist microphone=() disables the mic for EVERY origin
# including self, so getUserMedia throws NotAllowedError no matter what the user
# grants in the browser/OS — silently killing all voice features. Keep this in sync
# with frontend/nginx.conf (which already uses microphone=(self)).
PERMISSIONS_POLICY="camera=(), microphone=(self), geolocation=(), payment=()"

# ─── Build the policy JSON ──────────────────────────────────────────────────
POLICY_CONFIG_FILE="/tmp/${APP_NAME}-rhp-config.json"
cat > "$POLICY_CONFIG_FILE" <<POLEOF
{
  "Name": "${POLICY_NAME}",
  "Comment": "Security headers for ${FRONTEND_URL} — HSTS/CSP/frame/referrer",
  "SecurityHeadersConfig": {
    "StrictTransportSecurity": {
      "Override": true,
      "AccessControlMaxAgeSec": 63072000,
      "IncludeSubdomains": true,
      "Preload": true
    },
    "ContentTypeOptions": { "Override": true },
    "FrameOptions": { "Override": true, "FrameOption": "SAMEORIGIN" },
    "ReferrerPolicy": {
      "Override": true,
      "ReferrerPolicy": "strict-origin-when-cross-origin"
    },
    "ContentSecurityPolicy": {
      "Override": true,
      "ContentSecurityPolicy": "${CSP}"
    }
  },
  "CustomHeadersConfig": {
    "Quantity": 3,
    "Items": [
      {
        "Header": "Permissions-Policy",
        "Value": "${PERMISSIONS_POLICY}",
        "Override": true
      },
      {
        "Header": "Link",
        "Value": "${LINK_HEADER}",
        "Override": true
      },
      {
        "Header": "Vary",
        "Value": "Accept",
        "Override": true
      }
    ]
  }
}
POLEOF

# ─── Create or update the Response Headers Policy ───────────────────────────
echo "=== CloudFront Response Headers Policy: ${POLICY_NAME} ==="

POLICY_ID=$(aws cloudfront list-response-headers-policies \
  --type custom \
  --query "ResponseHeadersPolicyList.Items[?ResponseHeadersPolicy.ResponseHeadersPolicyConfig.Name=='${POLICY_NAME}'].ResponseHeadersPolicy.Id | [0]" \
  --output text 2>/dev/null || echo "None")

if [ "$POLICY_ID" = "None" ] || [ -z "$POLICY_ID" ]; then
  echo "Creating policy..."
  POLICY_ID=$(aws cloudfront create-response-headers-policy \
    --response-headers-policy-config "file://${POLICY_CONFIG_FILE}" \
    --query "ResponseHeadersPolicy.Id" --output text)
  echo "Created: $POLICY_ID"
else
  echo "Updating existing policy: $POLICY_ID"
  POLICY_ETAG=$(aws cloudfront get-response-headers-policy \
    --id "$POLICY_ID" --query "ETag" --output text)
  aws cloudfront update-response-headers-policy \
    --id "$POLICY_ID" \
    --if-match "$POLICY_ETAG" \
    --response-headers-policy-config "file://${POLICY_CONFIG_FILE}" \
    --query "ResponseHeadersPolicy.Id" --output text
  echo "Updated."
fi

# ─── Attach to the default (S3) cache behavior ──────────────────────────────
echo ""
echo "Attaching policy to distribution ${DIST_ID} (default behavior only)..."

CF_ETAG=$(aws cloudfront get-distribution-config --id "$DIST_ID" --query "ETag" --output text)
aws cloudfront get-distribution-config --id "$DIST_ID" \
  --query "DistributionConfig" > "/tmp/cf-dist-config-${APP_NAME}.json"

jq --arg pid "$POLICY_ID" \
  '.DefaultCacheBehavior.ResponseHeadersPolicyId = $pid' \
  "/tmp/cf-dist-config-${APP_NAME}.json" \
  > "/tmp/cf-dist-config-${APP_NAME}-new.json"

aws cloudfront update-distribution \
  --id "$DIST_ID" \
  --distribution-config "file:///tmp/cf-dist-config-${APP_NAME}-new.json" \
  --if-match "$CF_ETAG" \
  --query "Distribution.{Id:Id,Status:Status}" --output table

echo ""
echo "=== Done ==="
echo "Policy ID: $POLICY_ID"
echo "CloudFront will propagate in 5–15 min. Then verify at:"
echo "  https://securityheaders.com/?q=${FRONTEND_URL}"
echo "  https://observatory.mozilla.org/analyze/${FRONTEND_URL#https://}"
echo ""
echo "If CSP breaks the app, check browser console for violations and either"
echo "narrow the offending source or add it to the CSP in this script."
