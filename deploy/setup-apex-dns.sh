#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Make the apex domain (archeticto.com, no www) resolve to the CloudFront
# distribution, so typing the bare domain works and reputation scanners that
# probe the apex don't see a dead address.
#
# Two steps:
#   1. Add `archeticto.com` as an alternate domain (alias) on the CloudFront
#      distribution. Safe because the ACM cert already covers both
#      archeticto.com and www.archeticto.com as SANs.
#   2. Create a Route 53 A-ALIAS record for the apex pointing at CloudFront.
#      (Plus AAAA for IPv6, since the distribution supports it.)
#
# Idempotent: skips each step if already done.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

if [ ! -f "$SCRIPT_DIR/.frontend-output" ]; then
  echo "ERROR: Run setup-frontend.sh first (missing .frontend-output)."
  exit 1
fi
source "$SCRIPT_DIR/.frontend-output"

APEX="archeticto.com"
WWW="www.archeticto.com"
# CloudFront's canonical Route 53 hosted zone ID (global, never changes).
CF_ROUTE53_ZONE="Z2FDTNDATAQYW2"

# ─── Find our hosted zone ────────────────────────────────────────────────────
ZONE_ID=$(aws route53 list-hosted-zones-by-name \
  --dns-name "$APEX" \
  --query "HostedZones[?Name==\`${APEX}.\`].Id | [0]" \
  --output text 2>/dev/null | sed 's|/hostedzone/||')

if [ -z "$ZONE_ID" ] || [ "$ZONE_ID" = "None" ]; then
  echo "ERROR: No Route 53 hosted zone found for $APEX"
  exit 1
fi
echo "Hosted zone: $ZONE_ID"

# ─── Step 1: Add apex to CloudFront aliases (if missing) ─────────────────────
echo ""
echo "=== Step 1: CloudFront aliases ==="
CURRENT_ALIASES=$(aws cloudfront get-distribution --id "$DIST_ID" \
  --query 'Distribution.DistributionConfig.Aliases.Items' --output json)

if echo "$CURRENT_ALIASES" | jq -e --arg a "$APEX" 'index($a)' >/dev/null; then
  echo "✓ $APEX already in CloudFront aliases — skipping"
else
  echo "Adding $APEX to CloudFront aliases..."
  CF_ETAG=$(aws cloudfront get-distribution-config --id "$DIST_ID" --query "ETag" --output text)
  aws cloudfront get-distribution-config --id "$DIST_ID" \
    --query "DistributionConfig" > "/tmp/cf-config-apex.json"

  jq --arg apex "$APEX" --arg www "$WWW" '
    .Aliases.Items = ([$www, $apex] | unique) |
    .Aliases.Quantity = (.Aliases.Items | length)
  ' "/tmp/cf-config-apex.json" > "/tmp/cf-config-apex-new.json"

  aws cloudfront update-distribution \
    --id "$DIST_ID" \
    --distribution-config "file:///tmp/cf-config-apex-new.json" \
    --if-match "$CF_ETAG" \
    --query "Distribution.{Id:Id,Status:Status}" --output table
  echo "CloudFront will propagate the alias in 5–15 min."
fi

# ─── Step 2: Route 53 A + AAAA ALIAS records for apex ────────────────────────
echo ""
echo "=== Step 2: Route 53 apex ALIAS records ==="
HAS_APEX_A=$(aws route53 list-resource-record-sets \
  --hosted-zone-id "$ZONE_ID" \
  --query "ResourceRecordSets[?Name==\`${APEX}.\` && Type==\`A\`] | length(@)" \
  --output text)

if [ "$HAS_APEX_A" != "0" ]; then
  echo "✓ Apex A record already exists — skipping (delete it manually if you want to re-create)"
else
  echo "Creating A + AAAA ALIAS records for $APEX → $CF_DOMAIN"
  cat > "/tmp/apex-records.json" <<RRSET
{
  "Comment": "Apex ALIAS to CloudFront for reputation/UX parity with www",
  "Changes": [
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "${APEX}.",
        "Type": "A",
        "AliasTarget": {
          "HostedZoneId": "${CF_ROUTE53_ZONE}",
          "DNSName": "${CF_DOMAIN}.",
          "EvaluateTargetHealth": false
        }
      }
    },
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "${APEX}.",
        "Type": "AAAA",
        "AliasTarget": {
          "HostedZoneId": "${CF_ROUTE53_ZONE}",
          "DNSName": "${CF_DOMAIN}.",
          "EvaluateTargetHealth": false
        }
      }
    }
  ]
}
RRSET

  aws route53 change-resource-record-sets \
    --hosted-zone-id "$ZONE_ID" \
    --change-batch "file:///tmp/apex-records.json" \
    --query "ChangeInfo.{Id:Id,Status:Status}" --output table
  echo "Route 53 propagation is usually <60s."
fi

# ─── Verify ──────────────────────────────────────────────────────────────────
echo ""
echo "=== Verify (after CloudFront propagation) ==="
echo "  dig +short ${APEX}"
echo "  curl -I https://${APEX}/"
echo ""
echo "You should see a 200 (or 301→www if you add a redirect later). If curl"
echo "returns SSL_ERROR or 403, CloudFront hasn't finished propagating the"
echo "alias — wait and retry."
