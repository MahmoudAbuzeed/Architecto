-- Per-user Arabic TTS voice style preference.
-- Values: 'dialect' | 'multilingual' | NULL (NULL = auto / backend smart default).
ALTER TABLE "User" ADD COLUMN "arabicVoiceStyle" TEXT;
