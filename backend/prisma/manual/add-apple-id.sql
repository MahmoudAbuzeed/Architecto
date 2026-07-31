-- Sign in with Apple: add the stable Apple subject id to User, mirroring googleId.
-- Apply by hand (prisma migrate is broken on these DBs). Postgres allows many
-- NULLs under a unique index, so existing rows are unaffected.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "appleId" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "User_appleId_key" ON "User" ("appleId");
