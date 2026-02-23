#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Custom domain setup for Architecto: www.archeticto.com
# 1. Request ACM certificate (DNS validation)
# 2. Update CloudFront with alias + certificate
# 3. You add DNS records at your registrar
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/env.sh"

DOMAIN="archeticto.com"
WWW_DOMAIN="www.archeticto.com"
AWS_REGION_CERT="us-east-1"   # ACM cert for CloudFront must be in us-east-1

# Load frontend outputs (CloudFront distribution)
if [ ! -f "$SCRIPT_DIR/.frontend-output" ]; then
  echo "ERROR: Run setup-frontend.sh first."
  exit 1
fi
source "$SCRIPT_DIR/.frontend-output"

usage() {
  echo "Usage: $0 [command]"
  echo ""
  echo "Commands:"
  echo "  request-cert     Request ACM certificate for ${WWW_DOMAIN} (and ${DOMAIN})."
  echo "                   Then add the DNS validation records at your registrar."
  echo "  update-cdn       Update CloudFront to use the certificate and ${WWW_DOMAIN}."
  echo "                   Run after the certificate status is 'ISSUED'."
  echo "  status          Show certificate and CloudFront alias status."
  echo ""
  echo "After update-cdn, add this DNS record at your domain registrar:"
  echo "  CNAME  www  ->  ${CF_DOMAIN}"
  echo ""
  echo "Then set FRONTEND_URL in env.sh to https://${WWW_DOMAIN} and redeploy backend."
  exit 0
}

# ─── Request ACM certificate ────────────────────────────────────────────────
request_cert() {
  echo "=== Requesting ACM certificate (${AWS_REGION_CERT}) ==="
  CERT_ARN=$(aws acm request-certificate \
    --domain-name "$WWW_DOMAIN" \
    --subject-alternative-names "$DOMAIN" \
    --validation-method DNS \
    --region "$AWS_REGION_CERT" \
    --query "CertificateArn" --output text 2>/dev/null || true)

  if [ -z "$CERT_ARN" ]; then
    # May already exist
    CERT_ARN=$(aws acm list-certificates --region "$AWS_REGION_CERT" \
      --query "CertificateSummaryList[?DomainName=='${WWW_DOMAIN}' || DomainName=='${DOMAIN}'].CertificateArn | [0]" --output text)
  fi

  if [ -z "$CERT_ARN" ] || [ "$CERT_ARN" = "None" ]; then
    echo "Failed to request or find certificate."
    exit 1
  fi

  echo "Certificate ARN: $CERT_ARN"
  echo ""

  # Show validation records
  echo "Add these CNAME records at your DNS provider (for certificate validation):"
  echo ""
  aws acm describe-certificate --certificate-arn "$CERT_ARN" --region "$AWS_REGION_CERT" \
    --query "Certificate.DomainValidationOptions[*].ResourceRecord" --output json | jq -r '.[] | "  \(.Name)  CNAME  ->  \(.Value)"'
  echo ""
  echo "After validation (status ISSUED), run: $0 update-cdn"
  echo "Save the certificate ARN for update-cdn: export CERT_ARN=\"$CERT_ARN\""
}

# ─── Update CloudFront distribution ──────────────────────────────────────────
update_cdn() {
  if ! command -v jq &>/dev/null; then
    echo "ERROR: jq is required. Install with: brew install jq"
    exit 1
  fi
  if [ -z "${CERT_ARN:-}" ]; then
    CERT_ARN=$(aws acm list-certificates --region "$AWS_REGION_CERT" \
      --certificate-statuses ISSUED \
      --query "CertificateSummaryList[?DomainName=='${WWW_DOMAIN}' || DomainName=='${DOMAIN}'].CertificateArn | [0]" --output text)
  fi
  if [ -z "$CERT_ARN" ] || [ "$CERT_ARN" = "None" ]; then
    echo "ERROR: No ISSUED certificate found for ${WWW_DOMAIN}. Run request-cert and validate first."
    exit 1
  fi

  echo "=== Updating CloudFront distribution ${DIST_ID} ==="
  echo "  Alias: ${WWW_DOMAIN}"
  echo "  Certificate: ${CERT_ARN}"
  echo ""

  ETag=$(aws cloudfront get-distribution-config --id "$DIST_ID" --query "ETag" --output text)
  aws cloudfront get-distribution-config --id "$DIST_ID" --query "DistributionConfig" > "/tmp/cf-config-${APP_NAME}.json"

  # Add Aliases and ViewerCertificate using jq (Certificate must be string; CloudFrontDefaultCertificate must be bool)
  jq --arg alias "$WWW_DOMAIN" --arg cert "$CERT_ARN" '
    .Aliases = { "Quantity": 1, "Items": [$alias] } |
    .ViewerCertificate = {
      "ACMCertificateArn": $cert,
      "SSLSupportMethod": "sni-only",
      "MinimumProtocolVersion": "TLSv1.2_2021",
      "CertificateSource": "acm",
      "Certificate": false,
      "CloudFrontDefaultCertificate": false
    }
  ' "/tmp/cf-config-${APP_NAME}.json" > "/tmp/cf-config-${APP_NAME}-new.json"
  # AWS CLI expects Certificate as string "false" for ViewerCertificate
  sed -i.bak 's/"Certificate": false/"Certificate": "false"/' "/tmp/cf-config-${APP_NAME}-new.json"

  aws cloudfront update-distribution \
    --id "$DIST_ID" \
    --distribution-config "file:///tmp/cf-config-${APP_NAME}-new.json" \
    --if-match "$ETag" \
    --query "Distribution.{Id:Id,DomainName:DomainName,Status:Status,Aliases:DistributionConfig.Aliases}" \
    --output table

  echo ""
  echo "=== Next steps ==="
  echo "1. At your domain registrar, add a CNAME record:"
  echo "     Name:  www   (or www.architecto.com depending on provider)"
  echo "     Value: ${CF_DOMAIN}"
  echo ""
  echo "2. Set FRONTEND_URL in deploy/env.sh:"
  echo "     export FRONTEND_URL=\"https://${WWW_DOMAIN}\""
  echo ""
  echo "3. Redeploy the backend so CORS and email links use the new URL:"
  echo "     cd deploy && ./deploy.sh backend"
  echo "   (or push to main if using GitHub Actions; then set FRONTEND_URL in ECS task env or redeploy with env.sh loaded)"
  echo ""
  echo "CloudFront may take 5–15 minutes to deploy. After DNS propagates, the app will be at https://${WWW_DOMAIN}"
}

# ─── Status ──────────────────────────────────────────────────────────────────
status() {
  echo "=== Certificate (${AWS_REGION_CERT}) ==="
  aws acm list-certificates --region "$AWS_REGION_CERT" \
    --query "CertificateSummaryList[?DomainName=='${WWW_DOMAIN}' || DomainName=='${DOMAIN}']" --output table 2>/dev/null || echo "None found."
  echo ""
  echo "=== CloudFront (${DIST_ID}) ==="
  aws cloudfront get-distribution-config --id "$DIST_ID" \
    --query "DistributionConfig.{Aliases:Aliases,ViewerCert:ViewerCertificate.ACMCertificateArn}" --output json 2>/dev/null | jq .
}

CMD="${1:-}"
case "$CMD" in
  request-cert) request_cert ;;
  update-cdn)   update_cdn ;;
  status)       status ;;
  -h|--help)    usage ;;
  *)            usage ;;
esac
