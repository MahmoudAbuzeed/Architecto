-- AlterEnum: Add CUSTOM to MockInterviewRole
ALTER TYPE "MockInterviewRole" ADD VALUE 'CUSTOM';

-- AlterTable: Add customRoleTitle and customRoleDesc to MockInterview
ALTER TABLE "MockInterview" ADD COLUMN "customRoleTitle" TEXT;
ALTER TABLE "MockInterview" ADD COLUMN "customRoleDesc" TEXT;
