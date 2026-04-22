# Secret management

All runtime secrets for Architecto are injected from **gitignored env files** — never from committed config.

## The four files

| File | Committed? | Purpose |
|---|---|---|
| `backend/.env.example` | yes | Placeholder schema for local dev |
| `backend/.env` | **no** (gitignored) | Your local dev values |
| `backend/.env.prod.example` | yes | Placeholder schema for prod |
| `backend/.env.prod` | **no** (gitignored) | Real prod values — lives only on the deploy host / your secret store |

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

## Prod with AWS ECS (existing flow)

The ECS deploy path uses `deploy/env.sh` (also gitignored) to export vars for the AWS CLI / Task Definition generators in `deploy/setup-ecs.sh`. See that file for usage; the secret-safety rules are the same: the filled `env.sh` must never be committed.

## What lives where

| Secret | docker-compose prod | ECS |
|---|---|---|
| DB password | `backend/.env.prod` + `$POSTGRES_PASSWORD` shell var | AWS RDS, injected via task-def env |
| JWT_PRIVATE_KEY / PUBLIC_KEY | `backend/.env.prod` | Task-def env (base64-encoded PEM) |
| ANTHROPIC_API_KEY | `backend/.env.prod` | Task-def env |
| TLS certs | `deploy/ssl/*.pem` (gitignored) | ACM + ALB |

## Rotation

- **JWT keypair:** run `npm run gen:jwt-keys`, replace values in `.env.prod`, `docker compose restart backend`. **All existing tokens are invalidated** — users re-auth once.
- **AWS keys:** rotate in IAM console, update `.env.prod` (or the ECS task def), restart the backend.
- **DB password:** rotate via `ALTER USER`, update `DATABASE_URL` in `.env.prod` AND the `POSTGRES_PASSWORD` shell var, restart postgres + backend.

If a secret leaks (including into chat logs, screenshots, or commits), treat the old value as burned and rotate **before** investigating scope.
