-- Freemium: new users start creditless. Free tier = Learn (Haiku) for free +
-- one free design "taste"; credits are a subscriber-only concept granted on
-- subscription. Only the column DEFAULT changes — existing rows keep their
-- balance (free users' balance is simply unused / hidden in the UI).

ALTER TABLE "User" ALTER COLUMN "credits" SET DEFAULT 0;
