-- Drop the existing FK without cascade and re-add with ON DELETE CASCADE ON UPDATE CASCADE.
-- Without this, deleting a User -> Team (cascade) was blocked by EnterpriseAccount_teamId_fkey.
ALTER TABLE "EnterpriseAccount" DROP CONSTRAINT "EnterpriseAccount_teamId_fkey";

ALTER TABLE "EnterpriseAccount"
  ADD CONSTRAINT "EnterpriseAccount_teamId_fkey"
  FOREIGN KEY ("teamId") REFERENCES "Team"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
