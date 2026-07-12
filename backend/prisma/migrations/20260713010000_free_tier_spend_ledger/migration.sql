-- Global free-tier (creditless) live-AI spend ledger. One row per period
-- ("M:YYYY-MM" / "D:YYYY-MM-DD"), cents accumulated by FreeTierBudgetService.
-- Backs the hard monthly/daily cap on what free users can cost.
CREATE TABLE "FreeTierSpendLedger" (
    "period" TEXT NOT NULL,
    "cents" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FreeTierSpendLedger_pkey" PRIMARY KEY ("period")
);
