-- AlterTable: Update default credits for new users from 50000 to 100000
ALTER TABLE "User" ALTER COLUMN "credits" SET DEFAULT 100000;
