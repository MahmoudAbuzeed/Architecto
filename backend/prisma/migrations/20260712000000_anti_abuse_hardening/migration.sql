-- Anti-abuse hardening: durable free-tier identity, IP velocity, race-safe free
-- tastes, OTP lockout, and referral payout gating.
--
-- Safety notes (see backend/CLAUDE.md migration rules):
--  * New nullable columns + new tables only for User → no rewrite, no P3009 risk.
--  * normalizedEmail / googleId are UNIQUE but NULLABLE: Postgres treats NULLs as
--    distinct, so the unique index is valid even though every existing row is NULL
--    until the idempotent seed backfill populates them.
--  * FreeTierEntitlement and SignupAttempt intentionally have NO foreign key — they
--    must OUTLIVE the User row (the whole point of the tombstone). This is a
--    deliberate deviation from the "FKs always CASCADE" rule.
--  * ReferralReward.status backfills existing rows to GRANTED (they were paid out
--    under the old immediate-grant code) before the unique index is added.

-- ─── User: identity + OTP lockout columns ────────────────────────────────────
ALTER TABLE "User" ADD COLUMN     "normalizedEmail" TEXT;
ALTER TABLE "User" ADD COLUMN     "googleId" TEXT;
ALTER TABLE "User" ADD COLUMN     "failedOtpAttempts" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "User" ADD COLUMN     "otpLockedUntil" TIMESTAMP(3);

CREATE UNIQUE INDEX "User_normalizedEmail_key" ON "User"("normalizedEmail");
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- ─── ReferralReward: payout status + one-reward-per-referred guarantee ────────
CREATE TYPE "ReferralRewardStatus" AS ENUM ('PENDING', 'GRANTED', 'REJECTED');

ALTER TABLE "ReferralReward" ADD COLUMN     "status" "ReferralRewardStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "ReferralReward" ADD COLUMN     "grantedAt" TIMESTAMP(3);

-- Existing rewards were granted immediately under the old code path.
UPDATE "ReferralReward" SET "status" = 'GRANTED', "grantedAt" = "createdAt";

-- Defensive de-dup before the unique index: keep the earliest reward per referred
-- user, drop any later duplicates (there should be none in practice).
DELETE FROM "ReferralReward" a
USING "ReferralReward" b
WHERE a."referredId" = b."referredId"
  AND a."createdAt" > b."createdAt";

CREATE UNIQUE INDEX "ReferralReward_referredId_key" ON "ReferralReward"("referredId");
CREATE INDEX "ReferralReward_referrerId_status_idx" ON "ReferralReward"("referrerId", "status");

-- ─── FreeTierEntitlement: survives account deletion (no FK) ───────────────────
CREATE TABLE "FreeTierEntitlement" (
    "id" TEXT NOT NULL,
    "emailHash" TEXT NOT NULL,
    "freeDesignUsed" BOOLEAN NOT NULL DEFAULT false,
    "freeCareerUsed" BOOLEAN NOT NULL DEFAULT false,
    "freeInterviewUsed" BOOLEAN NOT NULL DEFAULT false,
    "freeMockUsed" BOOLEAN NOT NULL DEFAULT false,
    "deleteCount" INTEGER NOT NULL DEFAULT 0,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastDeletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastIpHash" TEXT,
    "clearedAt" TIMESTAMP(3),
    "clearedByAdminId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FreeTierEntitlement_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FreeTierEntitlement_emailHash_key" ON "FreeTierEntitlement"("emailHash");
CREATE INDEX "FreeTierEntitlement_lastIpHash_idx" ON "FreeTierEntitlement"("lastIpHash");
CREATE INDEX "FreeTierEntitlement_deleteCount_idx" ON "FreeTierEntitlement"("deleteCount");

-- ─── SignupAttempt: DB-backed signup velocity (no FK) ─────────────────────────
CREATE TABLE "SignupAttempt" (
    "id" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "normalizedEmail" TEXT NOT NULL,
    "succeeded" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SignupAttempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SignupAttempt_ipHash_createdAt_idx" ON "SignupAttempt"("ipHash", "createdAt");
CREATE INDEX "SignupAttempt_normalizedEmail_createdAt_idx" ON "SignupAttempt"("normalizedEmail", "createdAt");

-- ─── FreeTasteClaim: race-safe one-shot marker (CASCADE with the live account) ─
CREATE TABLE "FreeTasteClaim" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FreeTasteClaim_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FreeTasteClaim_userId_feature_key" ON "FreeTasteClaim"("userId", "feature");
CREATE INDEX "FreeTasteClaim_userId_idx" ON "FreeTasteClaim"("userId");

ALTER TABLE "FreeTasteClaim" ADD CONSTRAINT "FreeTasteClaim_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
