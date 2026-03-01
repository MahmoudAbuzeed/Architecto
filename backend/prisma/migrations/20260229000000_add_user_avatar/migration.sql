-- Add avatarUrl to User for profile picture
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "avatarUrl" TEXT;
