-- Adds the APPLE value to the PaymentProvider enum so RevenueCat (Apple
-- In-App Purchase) webhooks can create/activate the shared Subscription row,
-- exactly like the existing web providers. Additive and backward-compatible —
-- no existing rows change.
--
-- NOTE: Postgres disallows using a newly-added enum value in the SAME
-- transaction that adds it. Prisma runs each migration statement on its own,
-- and nothing here references 'APPLE', so this is safe. If applying by hand,
-- run this ALTER on its own (not inside a BEGIN/COMMIT that also inserts APPLE).

-- AlterEnum
ALTER TYPE "PaymentProvider" ADD VALUE 'APPLE';
