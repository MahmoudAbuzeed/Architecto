-- Fix LearnerProfile: ensure composite unique (userId, category) exists
-- Some DBs may still have old unique on userId only from pre-migration state

-- Drop old unique on userId (constraint and/or index)
ALTER TABLE "LearnerProfile" DROP CONSTRAINT IF EXISTS "LearnerProfile_userId_key";
DROP INDEX IF EXISTS "LearnerProfile_userId_key";

-- Ensure composite unique exists
DROP INDEX IF EXISTS "LearnerProfile_userId_category_key";
CREATE UNIQUE INDEX "LearnerProfile_userId_category_key" ON "LearnerProfile"("userId", "category");
