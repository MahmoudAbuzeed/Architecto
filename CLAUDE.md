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

## Production Infrastructure (READ BEFORE DEPLOYING)

Prod migrated **off ECS/Fargate onto a single EC2 box** (cost reduction). The
`deploy/SECRETS.md` and `setup-ecs.sh` ECS references are legacy — **the live
runtime is the EC2 box**, not ECS.

### Topology
- **Backend:** one EC2 box (`t4g.small`, **ARM/Graviton → images built `linux/arm64`**) at `/opt/architecto`, inside the RDS VPC.
- **TLS / entrypoint:** Caddy (auto-TLS) is the sole public entrypoint; backend is internal-only on `:3000`. Box at Elastic IP `54.165.172.186` / `api.archeticto.com`.
- **DB:** PostgreSQL on **RDS** (reached over private SG; no Postgres container in prod).
- **Frontend:** S3 + CloudFront (see `.github/workflows/deploy-frontend.yml`).
- **AWS:** account `390926054705`, region `us-east-1`. ECR repo `architecto-backend`. Backend SG `sg-0f2d96f01adaf7885`.

### Deploy flow — `.github/workflows/deploy-backend.yml`
Triggers on **push to `main` touching `backend/**`** (or manual `workflow_dispatch`). Steps:
1. Validate migrations/seeds against a fresh Postgres.
2. Build `linux/arm64` image → push to ECR (`:<sha>` + `:latest`).
3. Temporarily open box SG port 22 for the runner IP (revoked at end).
4. SSH to box → `./fetch-secrets.sh` → `docker compose -f docker-compose.box.yml pull && up -d` → wait healthy.

So: **to ship a backend change, push to `main`.** To re-deploy without a code change (e.g. after a secret update), run the workflow via `workflow_dispatch`.

### Secrets — AWS Secrets Manager `architecto/prod` (JSON)
- `deploy/fetch-secrets.sh` (runs on box during deploy) dumps the **entire** secret JSON → `deploy/secrets.env`, and the ECS task-def `environment` block → `deploy/box.env`. `docker-compose.box.yml` loads **both** via `env_file`. ⇒ **Any key added to the `architecto/prod` secret automatically reaches the container** on the next deploy — no compose edit needed.
- Local files: `backend/.env` (dev), `backend/.env.prod` (gitignored prod *seed* snapshot — NOT read by the running box).

### ⚠️ DANGER: do NOT run `deploy/rotate-secrets.sh` blindly
It builds a payload from `backend/.env.prod` and does a **full `put-secret-value` REPLACE** of the secret. The local `.env.prod` currently has **empty values for ~11 critical keys** (JWT_*, ANTHROPIC_API_KEY, GOOGLE_CLIENT_SECRET, LEMONSQUEEZY_*, SMTP_PASS, AWS_*, SENTRY_DSN), so running it would **wipe those from prod → full outage**. The script's "will not overwrite" comment is wrong (put-secret-value does not merge).

**Safe way to add/change one prod secret:** edit it in the **AWS Console** (Secrets Manager → `architecto/prod` → Retrieve → Edit → add key → Save — this merges), OR `get-secret-value` → merge with `jq` → `put-secret-value`. Then re-run the deploy workflow so the box re-fetches.

### TTS provider note
**Azure is the PRIMARY TTS provider for ALL languages** (`AZURE_SPEECH_KEY`/`AZURE_SPEECH_REGION` in Secrets Manager) — Google billing was closed so the Google key is dead. Azure gives per-dialect Arabic neural voices + neural voices for en/es/fr/hi/de/pt/zh/ja/ko/tr. Google remains only a last-resort fallback if Azure is unconfigured (currently non-functional). Every voice feature (chat, interview, learn, walkthrough/"watch", welcome teaser) funnels through `TtsService.synthesize()` → Azure. See `backend/src/tts/tts.service.ts`.

---

## Database & Migrations

### PostgreSQL Connection
- **Local:** `postgresql://architect:architect_secret@localhost:5433/ai_architect`
- **Docker internal:** `postgresql://architect:architect_secret@postgres:5432/ai_architect`
- **Port:** 5433 on host → 5432 in container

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
