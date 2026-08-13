-- Marketing attribution captured at signup (first-touch utm_* params +
-- external referrer). Nullable, no defaults: absent for organic/direct signups.
ALTER TABLE "User"
  ADD COLUMN "signupSource" TEXT,
  ADD COLUMN "signupMedium" TEXT,
  ADD COLUMN "signupCampaign" TEXT,
  ADD COLUMN "signupReferrer" TEXT;
