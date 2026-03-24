-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('SOLO', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "Industry" AS ENUM ('FINTECH', 'PROPTECH', 'ECOMMERCE', 'HEALTHCARE', 'SAAS', 'LOGISTICS', 'EDTECH', 'MEDIA', 'GAMING', 'SOCIAL', 'MARKETPLACE', 'OTHER');

-- AlterTable: Add accountType and companyName to User
ALTER TABLE "User" ADD COLUMN "accountType" "AccountType" NOT NULL DEFAULT 'SOLO';
ALTER TABLE "User" ADD COLUMN "companyName" TEXT;
