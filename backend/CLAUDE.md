# Backend CLAUDE.md

## Framework & Stack
- **NestJS 11** with TypeScript 5.7
- **Prisma 5.22** ORM with PostgreSQL 16
- **Port:** 3000

## Module List (src/)
```
auth, chat, design, template, score, gallery, export, credits,
subscription, learn, interview, analyze, team, intelligence,
repository, mail, admin, code-execution, contact, career-path,
upload, ai, prisma, common
```

## Key Scripts
```bash
npm run start:dev          # Dev with watch
npm run build              # NestJS compile → dist/
npm run db:migrate         # prisma migrate deploy
npm run db:seed            # prisma db seed
npm run db:migrate:seed    # both
npm run db:studio          # Prisma Studio on :5555
```

## Authentication Pattern
```typescript
// Protect a route:
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@CurrentUser('id') userId: string) { ... }

// Skip throttle for SSE:
@SkipThrottle()
@Post(':id/stream')
stream(...) { ... }
```

## Prisma Service Usage
```typescript
// Inject PrismaService (singleton, registered globally)
constructor(private prisma: PrismaService) {}

// Always use transactions for multi-step operations
await this.prisma.$transaction(async (tx) => {
  await tx.model.create({ ... });
  await tx.other.update({ ... });
});
```

## Learn Module (LARGE — 87 files, 17k LOC)
- **Topics config:** `src/learn/topics.config.ts` + `topic-*.config.ts` files
- **Prompts:** `src/learn/learn-prompts.ts`
- **Gamification:** `src/learn/learn-gamification.service.ts`
- **Adding a new topic category:** Follow `topic-*.config.ts` pattern, add to `topics.config.ts` barrel

## Migration Patterns (CRITICAL)

### Enum type change — always:
```sql
ALTER TABLE "T" ALTER COLUMN "col" DROP DEFAULT;
ALTER TABLE "T" ALTER COLUMN "col" TYPE "NewEnum" USING "col"::text::"NewEnum";
ALTER TABLE "T" ALTER COLUMN "col" SET DEFAULT 'VAL'::"NewEnum";
```

### Array columns — always set NOT NULL + DEFAULT:
```sql
UPDATE "T" SET "col" = ARRAY[]::TEXT[] WHERE "col" IS NULL;
ALTER TABLE "T" ALTER COLUMN "col" SET NOT NULL;
ALTER TABLE "T" ALTER COLUMN "col" SET DEFAULT ARRAY[]::TEXT[];
```

### FK constraints — always CASCADE:
```sql
ALTER TABLE "T" ADD CONSTRAINT "fk" FOREIGN KEY ("col")
  REFERENCES "Other"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

## TypeScript Module Resolution
- **Main build** (`tsconfig.json`): `module: "nodenext"`, `moduleResolution: "nodenext"`
- **Seed scripts** (`tsconfig.seed.json`): `module: "CommonJS"`, `moduleResolution: "node"`
- Use `.js` extensions in imports for nodenext compatibility

## Environment Variables Required
```
DATABASE_URL
JWT_PRIVATE_KEY          # RS256 signing key, base64-encoded PEM (required)
JWT_PUBLIC_KEY           # RS256 verification key, base64-encoded PEM (required)
JWT_KEY_ID               # kid claim (default: architecto-default)
JWT_SECRET               # legacy HS256 — optional during RS256 transition
JWT_EXPIRATION=6h
JWT_REFRESH_EXPIRATION=7d
OAUTH_ISSUER             # default: https://www.archeticto.com
ANTHROPIC_API_KEY
PORT=3000
FRONTEND_URL
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
LEMONSQUEEZY_API_KEY
LEMONSQUEEZY_WEBHOOK_SECRET
# Multi-provider payments (each gated by `subscription` master flag + its own
# `payment_<provider>` flag). See .env.example for the full per-plan price IDs.
STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET / STRIPE_*_PRICE_ID
PADDLE_API_KEY / PADDLE_NOTIFICATION_SECRET / PADDLE_API_BASE / PADDLE_*_PRICE_ID
PAYMOB_SECRET_KEY / PAYMOB_PUBLIC_KEY / PAYMOB_HMAC_SECRET / PAYMOB_*_INTEGRATION_ID
SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS
MAIL_FROM
AWS_REGION / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / AWS_S3_BUCKET
```

## Founder Check-in Emails (src/lifecycle)
Dormant-user follow-up in the "founder asks why" style (plain text, four numbered
reasons, reply-able). Two cohorts, defined once in `lifecycle/dormant-cohorts.ts`
and reused by the cron, the admin Users list (`?cohort=`), the CSV export and
`deploy/sql/dormant-users.sql`:
- `never-activated` — signed up ≥3 days ago, zero `DesignSession` + zero `RepAttempt`
- `went-quiet` — activated, then nothing for ≥14 days (sent only if active within 90d)

Mechanics: hourly cron at **:05** (`LifecycleCronService`, advisory lock
`CRON_LOCK.LIFECYCLE_CHECKINS`) → users whose **local** hour is 10 → atomic
`updateMany … WHERE stamp IS NULL` claim → send. One email per user per cohort,
ever (`User.activationCheckinSentAt` / `winbackCheckinSentAt`). A send the mail
transport rejects releases the claim, so that user is retried on a later tick.
At most `LIFECYCLE_WINDOWS.sendsPerTick` (20) attempts per cohort per tick: every
account defaults to timezone UTC, so the backlog drips out over days instead of
spending the mail provider's daily quota (shared with OTP mail) in one burst.
Opt-out reuses `learningRemindersEnabled` + the existing `/unsubscribe?token=` link.
**Gated by feature flag `lifecycle_checkins` (fail-closed, ships OFF).** Preview the
copy from Admin → Users → Cohort → "Email me a preview", then flip the flag.
Env: `FOUNDER_NAME` / `FOUNDER_EMAIL` (must be on the verified sending domain) /
`FOUNDER_REPLY_TO` — all non-secret, so they go in the task-def `environment` block.

## Docker Entrypoint Logic
1. `prisma migrate deploy` (3 retries with P3009 auto-rollback)
2. `prisma db seed` (non-fatal)
3. `node dist/src/main.js`

## AI Integration
- **Provider:** `src/ai/ai.service.ts` wraps Anthropic SDK
- **Streaming:** `@anthropic-ai/sdk` with SSE via `stream()` helper
- **Model:** Claude (configured via `ANTHROPIC_API_KEY`)

## Multi-Provider Payments
- Providers: Lemon Squeezy, Stripe, Paddle, Paymob. Each implements the
  `PaymentProvider` strategy in `src/subscription/providers/` and is resolved via
  `PaymentProviderRegistry`. Webhooks normalize into `NormalizedSubscriptionEvent`
  and dispatch through `SubscriptionService.handleProviderWebhook` (provider-agnostic
  credit logic).
- A provider is usable only when BOTH the master `subscription` flag AND its own
  `payment_<provider>` flag are explicitly enabled (admin Feature Flags UI).
- Checkout creation is flag-gated; **webhooks are NOT** (in-flight callbacks must
  settle credits even if a provider was just toggled off).
- `Subscription` columns are provider-agnostic: `provider`, `providerSubscriptionId`,
  `providerCustomerId`, `providerOrderId`. Managed subs use the `admin-`/`manual-`/`ent_`
  prefix on `providerSubscriptionId` (provider-independent).
- Paymob is one-time / manual-renew (no auto-renew, EGP). Per-provider currency/amount
  lives in `plans.config.ts` `providerKeys`.

## Subscription Tiers (Lemon Squeezy variant IDs)
- PRO Monthly: 1360897
- PRO Annual: 1360908
- PRO+ Monthly: 1360912
- PRO+ Annual: 1360913
- Team Monthly: 1360916
- Team Annual: 1360918
