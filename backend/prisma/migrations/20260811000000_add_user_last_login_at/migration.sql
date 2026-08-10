-- Track the timestamp of a user's most recent successful login (admin visibility).
-- Nullable, no default: existing users show as "Never" until their next login.
ALTER TABLE "User" ADD COLUMN "lastLoginAt" TIMESTAMP(3);
