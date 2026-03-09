-- Add type, userId, and page fields to ContactInquiry for user feedback support
ALTER TABLE "ContactInquiry" ADD COLUMN "type" TEXT NOT NULL DEFAULT 'general';
ALTER TABLE "ContactInquiry" ADD COLUMN "userId" TEXT;
ALTER TABLE "ContactInquiry" ADD COLUMN "page" TEXT;

-- Add foreign key constraint for userId
ALTER TABLE "ContactInquiry" ADD CONSTRAINT "ContactInquiry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add index on source for filtering feedback vs enterprise
CREATE INDEX "ContactInquiry_source_idx" ON "ContactInquiry"("source");
