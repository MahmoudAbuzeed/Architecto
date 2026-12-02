# CLAUDE.md — Architecto Project

## Project Overview

**Architecto** is an AI-powered system design assistant. Users describe a system, and the app generates architecture diagrams, database designs, API contracts, scaling notes, and tradeoffs using Claude AI.

**Monorepo structure:**
```
architecto/
├── backend/       # NestJS 11 + Prisma 5 + PostgreSQL
├── frontend/      # React 19 + Vite 7 + TailwindCSS 4
├── packages/cli/  # Architecto CLI tool (tsup + ESM)
├── deploy/        # Deployment docs
└── docker-compose.yml
```

---

## Tech Stack

| Layer | Tech | Version |
|-------|------|---------|
| Backend | NestJS | 11.0.1 |
| ORM | Prisma | 5.22.0 |
| Database | PostgreSQL | 16 |
| Frontend | React | 19.2.0 |
| Build | Vite | 7.3.1 |
| Styling | TailwindCSS | 4.1 |
| State | Zustand | 5.0 |
| AI | Anthropic Claude API | - |
| Auth | JWT + Google OAuth 2.0 | - |
| Payments | Lemon Squeezy | - |
| Email | Resend (SMTP) | - |
| Storage | AWS S3 | - |

---

## Development Workflow

### Start Local Environment
```bash
# Start PostgreSQL (port 5433 externally, 5432 in Docker)
docker compose up -d postgres

# Backend dev server
cd backend && npm run start:dev

# Frontend dev server
cd frontend && npm run dev  # → http://localhost:5173
```

### Database Operations
```bash
cd backend
npm run db:migrate        # Apply pending migrations
npm run db:seed           # Run seed scripts
npm run db:migrate:seed   # Both at once
npm run db:studio         # Prisma Studio GUI
```

### Build & Deploy (local)
```bash
docker compose build      # Build all images
docker compose up         # Start all services
```

---

## Production Infrastructure (READ BEFORE DEPLOYING OR DEBUGGING)

**Live runtime = ECS Fargate behind an ALB** (cutover 2026-07-15). The single EC2 box, its
Elastic IP and the RDS bastion were **decommissioned 2026-07-19** — the only EC2 instance in the
account is the stopped SSM bastion `architecto-bastion` (see the runbook below). Infra is codified in `~/workspace/personal/architecto-infra`
(Terragrunt/OpenTofu, imported from live; live AWS state is authoritative). Treat
`deploy/*.sh`, `deploy/.*-output`, `EC2-MIGRATION.md`, `BOX-STATE.md`, `SECRETS.md` as
**historical hints only** — `.bastion-output` and the TG ARN / ALB DNS in `.ecs-output` are stale.

### Topology (AWS account `390926054705`, region `us-east-1`)

| Layer | Resource |
|-------|----------|
| DNS | Route53 zone `archeticto.com` (`Z06266183E0KJOULZ9KU9`); apex/www → CloudFront; `api.`/`ws.` → ALB |
| Frontend | CloudFront `E2VAANDT5QVNNN` → S3 `architecto-frontend-054705` (OAC); behaviors `/api/*`, `/socket.io/*`, `/.well-known/*` → origin `api.archeticto.com` |
| Load balancer | ALB `architecto-alb` (:443, SGs `sg-06c45d2124aaa2ff4`) → target group `architecto-backend-tg` (:3000, health `GET /api/health`, lb_cookie stickiness for Socket.IO) |
| Backend | ECS cluster `architecto-cluster`, service `architecto-backend-svc`, task family `architecto-backend`, container `architecto-backend`; Fargate **ARM64** 1 vCPU / 2 GB; autoscale min 2 / max 4 (CPU 60 %, 500 req/target); SG `sg-09f8766d33b2b3946`; **ECS Exec is OFF** |
| Image | ECR `architecto-backend:<git sha>` (+ `:latest`) — the tag **is** the deployed commit |
| Logs | CloudWatch `/ecs/architecto`, streams `backend/architecto-backend/<taskId>`, **3-day retention** (anything older is gone) |
| DB | RDS `architecto-db` — Postgres 16, `db.t3.micro`, single-AZ, **private** (`PubliclyAccessible=false`), db `ai_architect`, user `architect`, SG `sg-00f40f1c975f28421` |
| Uploads | S3 `architecto-uploads` |
| Secrets | Secrets Manager `architecto/prod` (JSON, 24 keys) |
| IAM | task exec role `architecto-ecs-exec-role`; GitHub OIDC roles `architecto-backend-deploy`, `architecto-frontend-deploy`, `architecto-infra-ci` |

**Observability is CloudWatch logs only.** `SENTRY_DSN` and `NEW_RELIC_LICENSE_KEY` are not set in
prod, so Sentry/New Relic are inert. The CloudWatch alarms named `Backend-API-*` / `RDS-High-*` /
`Prediction-Service-*` belong to a *different* project (ai-stock-picker) sharing the account —
Architecto has **no alerting** beyond the autoscaling alarms.

### Deploy flow
- **Backend** — `.github/workflows/deploy-backend.yml`, on push to `main` touching `backend/**` (or `workflow_dispatch`): validate migrations + seed on a fresh Postgres → build `linux/arm64` → push ECR `:<sha>`/`:latest` → clone the ACTIVE task def with the new image → register → rolling update (min 100 % / max 200 %, circuit breaker with auto-rollback) → wait stable → smoke `GET https://api.archeticto.com/api`.
- **Migrations run inside the container at task start** (`docker-entrypoint.sh`: `migrate deploy` with P3009 retry → seed (non-fatal) → node). A bad migration ⇒ new tasks never pass health ⇒ circuit breaker rolls back and the old revision keeps serving. Diagnose with `deploy/prod.sh events` + `deploy/prod.sh logs --since 30m "migrat|P30|Error"`.
- **Frontend** — `deploy-frontend.yml`, on push touching `frontend/**` or the learn topic configs: build → `s3 sync --delete` → CloudFront invalidation `/*`. Security headers / CF functions are applied by the manually-run `deploy/setup-security-headers.sh` (not CI).
- **Which commit is live:** `deploy/prod.sh status`. **Rollback:** `aws ecs update-service --cluster architecto-cluster --service architecto-backend-svc --task-definition architecto-backend:<prev-rev> --force-new-deployment`, or re-run the workflow from an older commit.

### Secrets — AWS Secrets Manager `architecto/prod` (JSON)
- Key names: `deploy/prod.sh secret-keys`. Values are injected via the task definition's **explicit `secrets` block**; non-secret config (`FRONTEND_URL`, `SMTP_HOST`, `LS_*_VARIANT_ID`, `JWT_EXPIRATION`, `GOOGLE_CLIENT_ID`, …) lives in its `environment` block. Both blocks are visible with `aws ecs describe-task-definition --task-definition architecto-backend`.
- ⚠️ **A NEW key added to Secrets Manager does NOT reach the container by itself.** CI clones the active task def (preserving existing entries, never adding). Add the key to the task def `secrets` block (register a new revision) and redeploy. Changing an **existing** key's value only needs a redeploy (`workflow_dispatch`) — ECS resolves secrets at task start.
- **Safe way to add/change one value:** AWS Console → Secrets Manager → `architecto/prod` → Retrieve → Edit → Save (merges), or `get-secret-value` → merge with `jq` → `put-secret-value`.
- **No secrets in this repo or in CLAUDE.md.** The local `aws` default profile is already authenticated to the account; everything else (`DATABASE_URL`, API keys) is pulled at call time by `deploy/prod.sh` and never echoed. Personal notes that must hold credentials go in `CLAUDE.local.md` (gitignored).

### ⚠️ DANGER: do NOT run `deploy/rotate-secrets.sh`
It builds a payload from `backend/.env.prod` and does a **full `put-secret-value` REPLACE**. `.env.prod` has **empty values for ~11 critical keys** (JWT_*, ANTHROPIC_API_KEY, GOOGLE_CLIENT_SECRET, LEMONSQUEEZY_*, SMTP_PASS, AWS_*), so running it would wipe them → full outage. Its "will not overwrite" comment is wrong.

### TTS provider note
**Azure is the PRIMARY TTS provider for ALL languages** (`AZURE_SPEECH_KEY`/`AZURE_SPEECH_REGION` in Secrets Manager) — Google billing was closed so the Google key is dead. Every voice feature funnels through `TtsService.synthesize()` → Azure (`backend/src/tts/tts.service.ts`). If all voice is down, check the Azure *subscription* state first (it was disabled once, 2026-08-02, with a still-valid key).

---

## Production Debugging Runbook — `deploy/prod.sh`

One entrypoint, **read-only by default**, uses the local AWS CLI identity, never prints credentials.
Run from the repo root. Use it *before* reaching for raw `aws` commands.

| Command | What it shows |
|---------|---------------|
| `deploy/prod.sh status` | service state, desired/running tasks, rollout state, **live image → git commit**, ALB target health, per-task AZ/start time, RDS status |
| `deploy/prod.sh health` | `GET /api/health` through the public ALB (`{status, database}`) |
| `deploy/prod.sh logs [--since 15m] [regex]` | app logs with ALB health-check spam removed; optional case-insensitive filter (e.g. `"user@x.com"`, `"tts|azure"`, `"P30"`) |
| `deploy/prod.sh errors [--since 1h]` | only warn/error lines (pino level ≥ 40), one per line with method/url/status/msg |
| `deploy/prod.sh requests [--since 15m]` | one line per HTTP request: time, status, method, url, ms — quick 4xx/5xx and latency scan |
| `deploy/prod.sh events` | ECS service events: deployments, rollbacks, task churn, scaling |
| `deploy/prod.sh deploys` | task-def revisions + ECR tags (which commits were built/deployed); `gh run list` if `gh auth login` was done |
| `deploy/prod.sh secret-keys` | key NAMES in `architecto/prod` (never values) |
| `deploy/prod.sh secret-get KEY` | ONE value, after an explicit y/N prompt — only when the user asks for it |
| `deploy/prod.sh tunnel` | open `localhost:15432` → RDS through the SSM bastion (starts the bastion if stopped). **Preferred DB route** |
| `deploy/prod.sh tunnel-status` / `tunnel-stop [--stop-bastion]` | check / close the tunnel; `--stop-bastion` also stops the instance to save cost |
| `deploy/prod.sh bastion-up` / `bastion-stop` / `bastion-down` | create-or-start / stop / fully remove the SSM-only bastion (state change → ask first) |
| `deploy/prod.sh install-ssm-plugin` | installs `session-manager-plugin` into `~/.local/bin` without sudo (already done on this Mac) |
| `deploy/prod.sh db-open` / `db-close` | **legacy fallback**: make RDS publicly accessible + allow your IP — only if the tunnel is impossible; **always close** |
| `deploy/prod.sh psql [--rw] [args]` | `psql` against prod, auto-routed through the tunnel when it is up. Default = server-side read-only transaction (writes fail); `--rw` prompts |
| `deploy/prod.sh sql "SELECT …"` | shorthand for a single read-only query |

Raw equivalents when you need them: `aws logs tail /ecs/architecto --since 30m --follow --format short`,
CloudWatch Logs Insights on `/ecs/architecto` (e.g. `fields @timestamp, req.method, req.url, res.statusCode, responseTime | filter res.statusCode >= 500 | sort @timestamp desc`).

### Reading the logs
- Lines are **pino JSON**: `level` (30 info / 40 warn / 50 error), `req.method`, `req.url`, `req.headers["x-forwarded-for"]` (client IP is the first entry), `res.statusCode`, `responseTime` (ms), `msg`, `err`. `hostname` (`ip-172-31-…`) tells which of the two tasks handled it.
- `GET /api/health` from `ELB-HealthChecker/2.0` fires every few seconds per task — `prod.sh` filters it; when using raw `aws logs tail`, `grep -v ELB-HealthChecker`.
- Auth headers are redacted; request bodies are not logged. Follow a user by filtering on their id/email in URLs or by the `x-forwarded-for` IP.

### Database access (RDS is private) — use the tunnel
RDS has no public endpoint. The direct route is an **SSM port-forward through a tiny bastion** in the RDS VPC (this is the modern form of the old `deploy/setup-bastion.sh` idea: same VPC/subnet, but `t4g.nano`, **no SSH port, no key pair, no inbound rules** — Systems Manager reaches it over outbound 443). Local port is **15432** so it never collides with the local dev DB on 5433.
```bash
deploy/prod.sh tunnel                 # starts the bastion if stopped (~40s), waits for SSM, opens localhost:15432 → RDS:5432
deploy/prod.sh sql "SELECT count(*) FROM \"User\";"   # psql/sql detect the tunnel and route through it
deploy/prod.sh psql                   # interactive, read-only transaction enforced server-side
deploy/prod.sh tunnel-stop --stop-bastion   # close tunnel; stop the instance (EBS-only cost while stopped)
```
- Bastion lifecycle: `bastion-up` (idempotent: IAM role `architecto-bastion-ssm` + SG `architecto-bastion-sg` + RDS-SG ingress from that SG + instance tagged `Name=architecto-bastion`), `bastion-stop`, `bastion-down` (terminate + clean up SG/IAM/ingress). Running cost ≈ $3/mo, stopped ≈ $0.70/mo. **The bastion exists since 2026-11-18 (`i-0978d8b89d688749f`) and is kept stopped** — `tunnel` starts it; finish with `tunnel-stop --stop-bastion`. The Feb-2026 one (`i-0865175aa032ca258`, in the stale `deploy/.bastion-output`) was terminated; only its key pair `architecto-bastion-key` and the local `.pem` remain and are no longer needed.
- Connection string comes from the secret (`DATABASE_URL_READONLY` if present, else `DATABASE_URL`) with pool params stripped and host:port rewritten to `localhost:15432` while the tunnel is up. `PROD_PSQL_URL=…` bypasses the secret lookup. Table names are Prisma-cased: quote them (`"User"`, `"DesignSession"`).
- Raw equivalent (what `tunnel` runs): `aws ssm start-session --target <bastion-id> --document-name AWS-StartPortForwardingSessionToRemoteHost --parameters '{"host":["architecto-db.cg9a8qkaw0ft.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["15432"]}'`.
- **Legacy fallback** `db-open`/`db-close` (wraps `rds-allow-dbeaver.sh`, needs gitignored `deploy/env.sh`) flips RDS to publicly accessible + adds your IP to the RDS SG. Use only if SSM is broken, and always `db-close`.

**Recommended one-time hardening (not done yet):** create a Postgres role `claude_readonly` with `SELECT` on all tables and store its URL as `DATABASE_URL_READONLY` in the secret — `prod.sh` will prefer it automatically. ECS Exec is a further option (`taskRoleArn` with `ssmmessages:*`, `update-service --enable-execute-command`) for running `npx prisma db execute` inside a task.

### Useful queries (all read-only)
```sql
-- who is this user / what plan
SELECT id, email, name, credits, "isAdmin", "isBanned", "isEmailVerified", "signupSource", "lastLoginAt", "createdAt"
FROM "User" WHERE email ILIKE 'someone@%';
SELECT "planSlug", status, provider, "providerSubscriptionId", "currentPeriodEnd", "cancelledAt"
FROM "Subscription" WHERE "userId" = '<id>';
SELECT amount, type, description, "createdAt" FROM "CreditTransaction" WHERE "userId" = '<id>' ORDER BY "createdAt" DESC LIMIT 20;
SELECT id, mode, status, title, "topicSlug", "createdAt" FROM "DesignSession" WHERE "userId" = '<id>' ORDER BY "createdAt" DESC LIMIT 20;
-- feature flags / plan gates
SELECT key, enabled, category FROM "FeatureFlag" ORDER BY category, key;
-- migration state on prod (failed rows have finished_at IS NULL)
SELECT migration_name, started_at, finished_at, rolled_back_at FROM _prisma_migrations ORDER BY started_at DESC LIMIT 10;
-- connection pressure (pool exhaustion / cron bursts)
SELECT state, count(*) FROM pg_stat_activity WHERE datname = 'ai_architect' GROUP BY 1;
-- abuse / signups
SELECT date_trunc('day', "createdAt") d, count(*) FILTER (WHERE succeeded) ok, count(*) total FROM "SignupAttempt" GROUP BY 1 ORDER BY 1 DESC LIMIT 14;
SELECT action, resource, "createdAt" FROM "AuditLog" WHERE "userId" = '<id>' ORDER BY "createdAt" DESC LIMIT 20;
```
Admin API alternatives (JWT of an admin user): `GET /api/admin/health`, `/api/admin/ai-health` (AI circuit-breaker + free-tier budget), `/api/admin/users?search=`, `/api/admin/feature-flags`, `/api/admin/ai-cost`. OpenAPI UI: `https://api.archeticto.com/api/docs`.

### Known failure signatures
| Symptom (in `prod.sh errors`) | Cause → where to look |
|---|---|
| Hourly at **:00:10**: `Timed out fetching a new connection from the connection pool … connection limit: 3` on `subscription/walkthrough/candidateScreening.findMany` | The hourly crons (`subscription-cron`, `learn-reminder-cron` ×2, `walkthrough-reconcile` every 30 min, `screening` every 10 min) all fire at the top of the hour against a pool of **3 connections per task** (`connection_limit=3` in `DATABASE_URL`). Observed live 2026-09-06. Fix = raise `connection_limit` in the secret (console merge, then redeploy) and/or stagger cron minutes. |
| ALB 502/503, targets `unhealthy` in `prod.sh status` | New tasks failing `/api/health` (DB unreachable, migration crash-loop, OOM at 2 GB). `prod.sh events` + `prod.sh logs --since 30m "migrat|P30|FATAL|heap"`. |
| Deploy "rolling back" in `prod.sh events` | Circuit breaker: the new revision never became healthy. Read the **new** task's stream (`backend/architecto-backend/<newTaskId>`), not the old one. |
| `P3009` in migration logs | Failed migration recorded in `_prisma_migrations`; entrypoint auto-resolves up to 3×. If it persists, inspect the failing SQL against the Migration Rules below. |
| 504 on long AI endpoints | CloudFront 60 s idle timeout — any AI endpoint that can exceed ~60 s **must stream (SSE)**. |
| `undefined` env var in prod that works locally | Key exists in Secrets Manager but not in the task-def `secrets`/`environment` block (see Secrets above). |
| All voice/TTS failing | Azure subscription disabled or key rotated — `prod.sh logs --since 1h "tts|azure"`. |
| `CODE_EXECUTION_UNAVAILABLE` / 503 on Run | `PISTON_API_URL` unset → falls back to public emkc.org which 401s. Needs a self-hosted Piston host (`deploy/CODE_EXECUTION.md`); Fargate cannot run it as a sidecar. |
| Frontend shows old build after deploy | CloudFront invalidation still in progress or `index.html` cached — `aws cloudfront list-invalidations --distribution-id E2VAANDT5QVNNN`. |
| Mic permission denied in browser | CloudFront `Permissions-Policy` header — `deploy/setup-security-headers.sh`. |

### Safety rules for prod work
- Read first. `status`, `health`, `logs`, `errors`, `requests`, `events`, `deploys`, `secret-keys`, `sql`/`psql` (read-only) are always safe to run.
- Anything that **changes prod or spends money** — `psql --rw`, `secret-get`, `bastion-up`/`bastion-down`, `db-open` (flips RDS public), `update-service`, editing the secret, registering task defs, Terragrunt `apply` — needs the user's explicit go-ahead for that specific action. `tunnel` / `tunnel-stop` / `bastion-stop` are fine to run when needed. Never run `deploy/rotate-secrets.sh`. Never `stop-task`/scale to 0 to "restart" — use `update-service --force-new-deployment`.
- Finish a DB session with `tunnel-stop` (add `--stop-bastion` if no one else needs it). If you ever used `db-open`, run `db-close` before finishing, even on failure.
- Logs are retained **3 days**: capture evidence (copy lines into the conversation or scratchpad) while investigating.

### Account housekeeping (open items as of 2026-09-06)
- The local `aws` default profile is the **account ROOT** (key `…YRPL`, created 2025-08); a second root key from **2020** is also Active. IAM user `mahmoudabuzeed` exists but only has `IAMUserChangePassword`. → give that user an admin (or ReadOnlyAccess + scoped) policy, switch the local profile, delete both root keys. Root MFA is on.
- Two **unassociated Elastic IPs** (`100.60.136.32`, `3.211.225.194`) — leftovers billing ~$3.6/mo each.
- Stray SG ingress `156.213.10.27/32:5432` on both `architecto-rds-sg` and `architecto-ecs-sg` from a `db-open` that was never closed. Key pair `architecto-bastion-key` (AWS) + `deploy/architecto-bastion-key.pem` (local) are leftovers of the Feb-2026 SSH bastion — the SSM bastion needs neither; delete both.
- Consider `RDS` `db.t3.micro` single-AZ + 1-day backups vs. the traffic; `MultiAZ=false`.

---

## Database & Migrations

### PostgreSQL Connection
- **Local:** `postgresql://architect:architect_secret@localhost:5433/ai_architect`
- **Docker internal:** `postgresql://architect:architect_secret@postgres:5432/ai_architect`
- **Port:** 5433 on host → 5432 in container
- **Prod:** private RDS `architecto-db` — never reachable directly; use `deploy/prod.sh db-open` → `deploy/prod.sh sql "…"` → `deploy/prod.sh db-close` (see Production Debugging Runbook)

### Migration Rules (CRITICAL)

1. **Enum type changes** — Always `DROP DEFAULT` before `ALTER TYPE`, then restore:
   ```sql
   ALTER TABLE "Model" ALTER COLUMN "col" DROP DEFAULT;
   ALTER TABLE "Model" ALTER COLUMN "col" TYPE "NewEnum" USING "col"::text::"NewEnum";
   ALTER TABLE "Model" ALTER COLUMN "col" SET DEFAULT 'VALUE'::"NewEnum";
   ```

2. **Array column defaults** — Set explicit `DEFAULT ARRAY[]::TEXT[]` and `NOT NULL`:
   ```sql
   ALTER TABLE "LearnerProfile" ALTER COLUMN "completedTopics" SET DEFAULT ARRAY[]::TEXT[];
   ALTER TABLE "LearnerProfile" ALTER COLUMN "completedTopics" SET NOT NULL;
   ```

3. **FK constraints** — Use `ON DELETE CASCADE ON UPDATE CASCADE` consistently.

4. **No DB-level defaults for Prisma-managed fields** — Prisma handles defaults at app level; avoid setting them in raw SQL unless required for data integrity.

5. **P3009 (failed migration) recovery** — Docker entrypoint auto-resolves with up to 3 retry attempts by rolling back the failed migration name and re-deploying.

### Migration Execution (Production Docker)
```
docker-entrypoint.sh:
  1. npx prisma migrate deploy (up to 3 retries on P3009)
  2. npx prisma db seed || echo "non-fatal"
  3. node dist/src/main.js
```

### Seeding
- **Main seed:** `prisma/seed.ts` (66.7 KB) — templates, topics, achievements
- **Specialized seeds:** `seed-topics.ts`, `seed-questions.ts`, `seed-coding-questions.ts`, `seed-gamification.ts`
- **Config:** `tsconfig.seed.json` uses `"module": "CommonJS"` for ts-node compatibility
- **Note:** Seed failures are non-fatal in production (app starts anyway)

---

## Backend Architecture

### Module Structure
```
src/
├── auth/          # JWT + Passport + Google OAuth + CLI device flow
├── chat/          # SSE streaming design sessions
├── design/        # Architecture output retrieval
├── learn/         # Gamified learning (87 files, 70+ categories)
├── interview/     # Interview mode + code execution
├── subscription/  # Lemon Squeezy payments
├── admin/         # Admin dashboard
├── team/          # Team collaboration
├── gallery/       # Public design gallery
├── ai/            # Anthropic Claude API wrapper
├── prisma/        # Prisma service (singleton)
└── common/        # Guards, decorators, pipes
```

### Authentication
- **JWT:** 6h access token, 7d refresh token (rotation on refresh)
- **Google OAuth:** `/api/auth/google` → callback → frontend redirect with tokens
- **CLI device flow:** `/api/auth/cli/code` → poll → approve
- **Guard:** `JwtAuthGuard` on all protected routes
- **Decorator:** `@CurrentUser('id')` extracts userId from payload
- **Lamma admin bridge** (`src/lamma-bridge/`): every admin (`isAdmin`) is also an admin of Lamma,
  the trivia app in `../lamma-backend`. `POST /api/admin/lamma/token` signs a 15-minute RS256 token
  (`aud: lamma-admin`, `typ: lamma_admin`) that Lamma verifies against `/api/auth/jwks`.
  `isScopedToken` (`src/auth/scoped-token.ts`) keeps such a token from ever being an Architecto
  session: the JWT strategy, `/auth/refresh` and the whiteboard socket refuse it. The pages are
  `frontend/src/pages/admin/lamma/*` (`/admin/lamma`), talking to Lamma through
  `src/services/lamma/client.ts`, never through `tokenStorage`.

### Rate Limiting
- short: 3 req/1s
- medium: 20 req/10s
- long: 60 req/60s
- `@SkipThrottle()` on SSE streaming endpoints

### Key API Patterns
- **SSE Streaming:** `POST /api/chat/sessions/:id/stream` and `/messages`
- **Global prefix:** `/api`
- **Validation:** `ValidationPipe` with `whitelist: true, forbidNonWhitelisted: true`

---

## Frontend Architecture

### Structure
```
src/
├── App.tsx        # React Router v7 routes
├── pages/         # 32 page components
├── components/    # Shared + feature components
├── services/      # API clients (Axios)
├── store/         # Zustand state stores
├── hooks/         # Custom React hooks
├── lib/           # Utilities (learn-categories.ts: 444 lines)
└── types/         # TypeScript interfaces
```

### Key Libraries
- **shadcn/ui** — Component library
- **Mermaid 10.9** — Architecture diagrams
- **React Flow 12** — Interactive graph editor
- **Monaco Editor** — Code editor (interview mode)
- **Excalidraw** — Whiteboarding

### API Communication
- Base URL: `VITE_API_URL` env variable
- All requests: `Authorization: Bearer {accessToken}`
- SSE responses parsed with `EventSource` or `fetch` + `ReadableStream`

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `deploy/prod.sh` | **Prod debugging entrypoint** — status / logs / errors / psql (read-only by default) |
| `backend/prisma/schema.prisma` | Database schema (1046 lines, 50+ models) |
| `backend/docker-entrypoint.sh` | Production migration + seed runner |
| `backend/src/learn/topics.config.ts` | Learning topics config (953 lines) |
| `backend/src/learn/learn-prompts.ts` | AI prompts for learning (782 lines) |
| `backend/prisma/seed.ts` | Main seed file (66.7 KB) |
| `frontend/src/lib/learn-categories.ts` | Category definitions (444 lines) |
| `frontend/src/App.tsx` | All frontend routes |

---

## Known Issues & Patterns to Watch

### Migration Issues (History)
1. **P3009 failures** — Enum cast with existing TEXT default. Fixed via entrypoint retry logic.
2. **Schema drift** — Fixed in `20260313100000_fix_schema_drift` (FK actions, missing indexes, enum TEXT→enum conversion).
3. **Array null violations** — Fixed in `20260315000000_fix_learner_profile_array_defaults`.

### Code Patterns
- **Learn module is huge** — 87 files, 17k LOC. When adding topics, follow existing `topic-*.config.ts` pattern.
- **tsconfig split** — Backend main build: `nodenext`, Seed scripts: `CommonJS` (via `tsconfig.seed.json`).
- **Seed is non-fatal** — If seed logic is critical, ensure it's idempotent and add fallback handling.

### Environment Variables
- Backend: `backend/.env` (see `.env.example` for required vars)
- Frontend: `frontend/.env` (prefix `VITE_`)
- **Never commit real secrets** — use `.env.example` in version control

---

## Prisma Schema Key Models

| Model | Purpose |
|-------|---------|
| `User` | Core account (email, credits, isAdmin) |
| `DesignSession` | Chat sessions (mode: DESIGN/LEARN/ANALYZE/INTERVIEW) |
| `Design` | Generated architecture output |
| `LearnerProfile` | Per-user, per-category learning state |
| `LearnChallenge` | Coding challenges with test cases |
| `LearnQuiz` | Quiz assessments |
| `Achievement` | Badge system |
| `InterviewQuestion` | System design interview questions |
| `Subscription` | Lemon Squeezy payment subscription |
| `Team` | Team collaboration |
| `PublishedDesign` | Public gallery designs |

---

## Adding New Features Checklist

### New Backend Module
1. `nest g module feature-name`
2. Create service, controller, DTOs
3. Add to `app.module.ts` imports
4. Protect routes with `JwtAuthGuard`
5. Use `@CurrentUser('id')` for user context

### New Database Model
1. Add to `schema.prisma`
2. `npx prisma migrate dev --name descriptive_name`
3. Update seed if initial data needed
4. Test locally before deploying

### New Migration Safety Checklist
- [ ] No enum changes without DROP DEFAULT first
- [ ] Array columns have explicit NOT NULL + DEFAULT ARRAY[]
- [ ] FK constraints use CASCADE
- [ ] Run `prisma migrate diff` to validate schema matches
- [ ] Test seed is idempotent

---

## Environment Setup (First Time)

```bash
# 1. Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Fill in required secrets in backend/.env:
# DATABASE_URL, JWT_SECRET, ANTHROPIC_API_KEY, GOOGLE_CLIENT_*, etc.

# 3. Start database
docker compose up -d postgres

# 4. Run migrations + seed
cd backend && npm run db:migrate:seed

# 5. Start servers
npm run start:dev        # backend
cd ../frontend && npm run dev  # frontend
```
