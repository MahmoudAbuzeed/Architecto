-- ─── Phase 1 + 6: CompanyStandards.logoUrl ─────────────────────────────────
ALTER TABLE "CompanyStandards" ADD COLUMN "logoUrl" TEXT;

-- ─── Phase 3: PipelineConfig new auto-mode flags ───────────────────────────
ALTER TABLE "PipelineConfig" ADD COLUMN "autoRejectBelowQuiz" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PipelineConfig" ADD COLUMN "autoNotifyOnPass" BOOLEAN NOT NULL DEFAULT false;

-- ─── Phase 3 + 6: CandidateScreening — new tracking fields ────────────────
ALTER TABLE "CandidateScreening" ADD COLUMN "currentStepIndex" INTEGER;
ALTER TABLE "CandidateScreening" ADD COLUMN "stepResults" JSONB;
ALTER TABLE "CandidateScreening" ADD COLUMN "acceptanceEmailSentAt" TIMESTAMP(3);
ALTER TABLE "CandidateScreening" ADD COLUMN "rejectionEmailSentAt" TIMESTAMP(3);

-- ─── Phase 5: BlueprintStep model + StepType enum ──────────────────────────
CREATE TYPE "StepType" AS ENUM ('QUIZ', 'CHAT', 'CODING', 'DOCUMENT_REVIEW', 'CUSTOM');

CREATE TABLE "BlueprintStep" (
    "id" TEXT NOT NULL,
    "blueprintId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "type" "StepType" NOT NULL DEFAULT 'CUSTOM',
    "durationMinutes" INTEGER NOT NULL DEFAULT 10,
    "companyRequirements" TEXT,
    "aiRefinedRequirements" TEXT,
    "aiAppendedContent" JSONB,
    "generatedContent" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlueprintStep_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BlueprintStep_blueprintId_order_idx" ON "BlueprintStep"("blueprintId", "order");

ALTER TABLE "BlueprintStep" ADD CONSTRAINT "BlueprintStep_blueprintId_fkey"
    FOREIGN KEY ("blueprintId") REFERENCES "InterviewBlueprint"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
