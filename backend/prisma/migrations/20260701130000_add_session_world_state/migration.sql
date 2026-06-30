-- Light running narrative "world state" for a Learn session so consecutive
-- lessons feel continuous (current scale, components added, prior decisions,
-- cliffhanger). Nullable JSON, Prisma-managed — no DB-level default.
ALTER TABLE "DesignSession" ADD COLUMN "worldState" JSONB;
