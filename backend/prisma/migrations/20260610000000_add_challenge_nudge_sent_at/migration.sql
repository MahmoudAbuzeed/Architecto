-- One-time "your challenge is waiting" nudge timestamp.
-- Additive nullable column: safe on existing rows, no default needed
-- (Prisma treats NULL as "never nudged").
ALTER TABLE "User" ADD COLUMN "challengeNudgeSentAt" TIMESTAMP(3);
