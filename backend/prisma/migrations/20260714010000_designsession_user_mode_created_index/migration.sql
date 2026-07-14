-- Free-tier daily session quota counts DesignSession rows by
-- (userId, mode, createdAt >= start-of-day) on every free lesson/walkthrough
-- start (assertFreeLearnDailyQuota, assertFreeWalkthroughDailyQuota) and on
-- getProgress's freeSessions lookup. DesignSession had no indexes, so these
-- were sequential scans over all users' sessions. Add a supporting composite
-- index so each count is an index scan as the table grows.
CREATE INDEX "DesignSession_userId_mode_createdAt_idx" ON "DesignSession"("userId", "mode", "createdAt");
