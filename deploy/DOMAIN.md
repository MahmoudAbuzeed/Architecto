# Custom domain: www.archeticto.com

Use the domain **www.archeticto.com** for your Architecto app (frontend + API on the same origin).

## 1. Buy the domain

Register **archeticto.com** at any registrar (Route 53, Namecheap, Cloudflare, etc.).

## 2. Request SSL certificate (AWS ACM)

From the repo root:

```bash
cd deploy
./setup-domain.sh request-cert
```

Add the **CNAME records** shown in the output at your DNS provider (for certificate validation). Wait until the certificate status is **ISSUED** (check in AWS Console → Certificate Manager, or run `./setup-domain.sh status`).

## 3. Attach domain to CloudFront

After the certificate is issued:

```bash
./setup-domain.sh update-cdn
```

(Optional) If you already have the certificate ARN: `CERT_ARN=arn:aws:acm:us-east-1:... ./setup-domain.sh update-cdn`

## 4. Point DNS to CloudFront

At your domain registrar / DNS host, add:

| Type  | Name | Value |
|-------|------|--------|
| CNAME | www  | `d20ghzvo6v3kzy.cloudfront.net` |

*(Use the CloudFront domain from `deploy/.frontend-output` as `CF_DOMAIN` if it differs.)*

- **Name**: `www` (so the host is www.archeticto.com). Some providers want the full name `www.archeticto.com`.
- **Value**: your CloudFront domain (e.g. `d20ghzvo6v3kzy.cloudfront.net`).

Optional: redirect **archeticto.com** → **www.archeticto.com** (many registrars offer “redirect” or “URL forwarding” for the root domain).

## 5. Set backend FRONTEND_URL

So CORS and email links use the custom domain:

1. In **deploy/env.sh** add or set:
   ```bash
   export FRONTEND_URL="https://www.archeticto.com"
   ```
2. Redeploy the backend once (so the ECS task definition gets the new URL):
   ```bash
   ./deploy.sh --backend-only
   ```
   Or push to `main` and then run the above locally with `env.sh` loaded so the new task def has `FRONTEND_URL`; subsequent GitHub Actions deploys will keep it.

After DNS propagates (minutes to a few hours), the app is available at **https://www.archeticto.com**. The API is **https://www.archeticto.com/api** (same origin).

## Commands reference

| Command | Purpose |
|--------|--------|
| `./setup-domain.sh request-cert` | Request ACM cert and show DNS validation records |
| `./setup-domain.sh update-cdn`   | Add www.archeticto.com and cert to CloudFront |
| `./setup-domain.sh status`      | Show cert and CloudFront alias status |

Requires: **jq** (`brew install jq`).
