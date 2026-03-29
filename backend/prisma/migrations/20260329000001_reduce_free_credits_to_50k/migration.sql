-- AlterTable: Reduce default credits from 100K to 50K for new users
ALTER TABLE "User" ALTER COLUMN "credits" SET DEFAULT 50000;
