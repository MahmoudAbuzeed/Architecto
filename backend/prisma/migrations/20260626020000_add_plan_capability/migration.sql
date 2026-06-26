-- Admin-editable plan ↔ capability matrix. Each row says whether a given
-- capability key is granted to a given plan slug. New standalone table — no
-- enum changes, no array columns, no FK (planSlug references PLANS config, not
-- a DB table). Rows are seeded from plans.config defaults by
-- seed-plan-capabilities.ts so gating behavior is unchanged until an admin edits.

CREATE TABLE "PlanCapability" (
    "id" TEXT NOT NULL,
    "planSlug" TEXT NOT NULL,
    "capabilityKey" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanCapability_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlanCapability_planSlug_capabilityKey_key" ON "PlanCapability"("planSlug", "capabilityKey");

CREATE INDEX "PlanCapability_planSlug_idx" ON "PlanCapability"("planSlug");
