-- CreateTable
CREATE TABLE "CompanyPrepProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "companyUrl" TEXT,
    "jobDescription" TEXT,
    "industry" "Industry",
    "prepPlan" JSONB,
    "focusAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyPrepProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CompanyPrepProfile_userId_status_idx" ON "CompanyPrepProfile"("userId", "status");

-- AddForeignKey
ALTER TABLE "CompanyPrepProfile" ADD CONSTRAINT "CompanyPrepProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
