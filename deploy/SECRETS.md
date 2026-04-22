# Secret management

No secret values are ever committed to the repo. Where they live at rest depends on where the code runs:

- **Local dev and docker-compose prod:** gitignored `.env` / `.env.prod` files on disk.
- **AWS ECS prod:** AWS Secrets Manager (`architecto/prod`), injected into the container by ECS via the task definition's `secrets` block.

## The four files

| File | Committed? | Purpose |
|---|---|---|
| `backend/.env.example` | yes | Placeholder schema for local dev |
| `backend/.env` | **no** (gitignored) | Your local dev values |
| `backend/.env.prod.example` | yes | Placeholder schema for prod |
| `backend/.env.prod` | **no** (gitignored) | Local snapshot of prod values — used to seed / rotate AWS Secrets Manager, or to run docker-compose prod directly. Not read by the ECS container. |

The root `.gitignore` pattern `.env.*` + `!**/.env.*.example` enforces this. `git check-ignore` will confirm any file you're worried about.

## Local dev

```bash
cp backend/.env.example backend/.env
cd backend && npm run gen:jwt-keys   # paste the three lines into backend/.env
docker compose up -d
```

## Prod with docker-compose

```bash
# 1. On the deploy host, create the prod env file (out-of-band, e.g. via scp/age/sops):
cp backend/.env.prod.example backend/.env.prod
vim backend/.env.prod                # fill in real secrets

# 2. Generate the RS256 keypair if you don't have one yet:
cd backend && npm run gen:jwt-keys   # paste into backend/.env.prod, then discard

# 3. Export the DB password into the compose shell env (it also needs to be
#    embedded in DATABASE_URL inside .env.prod):
export POSTGRES_PASSWORD='...'
export POSTGRES_USER='architect'
export POSTGRES_DB='ai_architect'

# 4. Put TLS certs at ./deploy/ssl/{cert.pem,key.pem} (gitignored via *.pem)

# 5. Launch:
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Prod with AWS ECS

Sensitive runtime values live in **AWS Secrets Manager** under the secret `architecto/prod` (JSON-keyed by env-var name). The ECS task definition references them via its `secrets` block — ECS fetches them at task start and injects each JSON key as an env var, so the NestJS `ConfigService` code path is unchanged.

### What goes where

| Variable | Location | Why |
|---|---|---|
| `DATABASE_URL`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY`, `JWT_SECRET` | Secrets Manager `architecto/prod` | sensitive |
| `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_TTS_API_KEY` | Secrets Manager `architecto/prod` | sensitive |
| `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_WEBHOOK_SECRET`, `SMTP_PASS` | Secrets Manager `architecto/prod` | sensitive |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `SENTRY_DSN` | Secrets Manager `architecto/prod` | sensitive |
| `NODE_ENV`, `PORT`, `FRONTEND_URL`, `SMTP_HOST/PORT/USER`, `MAIL_FROM*`, `LS_*_VARIANT_ID`, `GOOGLE_CLIENT_ID`, `JWT_KEY_ID`, `JWT_EXPIRATION`, etc. | Task-def `environment` (plaintext) | not sensitive |
| TLS certs | ACM + ALB | — |

The ECS execution role `architecto-ecs-exec-role` has an inline policy `architecto-secretsmanager-read` granting `secretsmanager:GetSecretValue` on `architecto/prod-*`. This is provisioned by [setup-ecs.sh](setup-ecs.sh) and does not need to be touched manually.

### `backend/.env.prod` — the local seed file

`backend/.env.prod` is **not** read by the running prod container anymore. It's a local snapshot you keep on your laptop (gitignored) to:
- seed the Secrets Manager secret when first bootstrapping, and
- drive `rotate-secrets.sh` when you rotate values.

Keep it current: after any rotation, update the file so it matches what's in Secrets Manager.

### First-time bootstrap

```bash
# 1. Fill real prod values into backend/.env.prod (gitignored).
cp backend/.env.prod.example backend/.env.prod
vim backend/.env.prod

# 2. Create the Secrets Manager secret from that file.
./deploy/rotate-secrets.sh --no-redeploy   # pushes to Secrets Manager; no ECS redeploy

# 3. Stand up / refresh ECS infra. setup-ecs.sh will look up the secret ARN,
#    attach the read-policy to the exec role, and emit a task-def with the
#    `secrets` block referencing it.
./deploy/setup-ecs.sh
```

### Rotation (the common path)

```bash
# Edit backend/.env.prod with the new values (locally), then:
./deploy/rotate-secrets.sh
```

The script:
1. Reads `backend/.env.prod`
2. Calls `aws secretsmanager put-secret-value` with a fresh JSON payload
3. Runs `aws ecs update-service --force-new-deployment` so running tasks restart and pick up the new values
4. Waits for the service to stabilize

`--no-redeploy` pushes the new version without touching ECS (useful if you want to batch multiple rotations, then deploy once).
`--dry-run` prints which keys would be sent.

### Per-secret rotation notes

- **JWT keypair:** `cd backend && npm run gen:jwt-keys`, paste into `.env.prod`, `./deploy/rotate-secrets.sh`. All existing tokens invalidate — users re-auth once.
- **AWS S3 keys:** rotate in IAM, update `.env.prod`, `./deploy/rotate-secrets.sh`. (Follow-up: swap these for an ECS task IAM role granting S3 access directly.)
- **DB password:** `ALTER USER` on RDS, update `DATABASE_URL` in `.env.prod`, `./deploy/rotate-secrets.sh`. (Follow-up: enable Secrets Manager native RDS rotation for zero-touch.)
- **Anthropic / Google / Lemon Squeezy / SMTP:** rotate at the vendor, update `.env.prod`, `./deploy/rotate-secrets.sh`.

If a secret leaks (chat logs, screenshots, commits), treat the old value as burned and rotate **before** investigating scope.
