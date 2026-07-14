-- Durable "free AI topic generation" taste flag on the account tombstone, so a
-- free user's one creditless topic generation survives account deletion +
-- re-register (parity with freeDesign/Career/Interview/MockUsed). Additive
-- BOOLEAN NOT NULL DEFAULT false — backfills existing rows to false, nobody has
-- spent this taste yet, so no data-migration risk.
ALTER TABLE "FreeTierEntitlement" ADD COLUMN "freeTopicUsed" BOOLEAN NOT NULL DEFAULT false;
