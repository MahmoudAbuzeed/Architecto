-- AlterTable: Remove trial period column
ALTER TABLE "User" DROP COLUMN IF EXISTS "trialEndsAt";
