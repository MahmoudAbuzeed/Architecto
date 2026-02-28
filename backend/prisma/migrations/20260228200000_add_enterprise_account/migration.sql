-- AlterTable: Add enterprise relation to ContactInquiry (no column change needed, relation is FK on EnterpriseAccount)

-- CreateTable
CREATE TABLE IF NOT EXISTS "EnterpriseAccount" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "maxSeats" INTEGER NOT NULL,
    "creditsPerSeat" INTEGER NOT NULL,
    "totalCredits" INTEGER NOT NULL,
    "billingCycle" TEXT NOT NULL DEFAULT 'monthly',
    "contractStartDate" TIMESTAMP(3) NOT NULL,
    "contractEndDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'active',
    "notes" TEXT,
    "inquiryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnterpriseAccount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "EnterpriseAccount_slug_key" ON "EnterpriseAccount"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "EnterpriseAccount_teamId_key" ON "EnterpriseAccount"("teamId");
CREATE UNIQUE INDEX IF NOT EXISTS "EnterpriseAccount_inquiryId_key" ON "EnterpriseAccount"("inquiryId");
CREATE INDEX IF NOT EXISTS "EnterpriseAccount_status_idx" ON "EnterpriseAccount"("status");

-- AddForeignKey
ALTER TABLE "EnterpriseAccount" ADD CONSTRAINT "EnterpriseAccount_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EnterpriseAccount" ADD CONSTRAINT "EnterpriseAccount_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "ContactInquiry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
