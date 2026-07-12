-- Free-tier per-user daily walkthrough-ask cap counts WalkthroughAskLog rows by
-- (userId, createdAt >= start-of-day) on every free ask. Add a supporting index
-- so that count is an index scan, not a full-table scan, as the log grows.
CREATE INDEX "WalkthroughAskLog_userId_createdAt_idx" ON "WalkthroughAskLog"("userId", "createdAt");
