-- CreateTable: WalkthroughAskLog
CREATE TABLE "WalkthroughAskLog" (
    "id" TEXT NOT NULL,
    "walkthroughId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stepIndex" INTEGER NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WalkthroughAskLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WalkthroughAskLog_walkthroughId_stepIndex_idx"
  ON "WalkthroughAskLog"("walkthroughId", "stepIndex");

ALTER TABLE "WalkthroughAskLog" ADD CONSTRAINT "WalkthroughAskLog_walkthroughId_fkey"
  FOREIGN KEY ("walkthroughId") REFERENCES "Walkthrough"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WalkthroughAskLog" ADD CONSTRAINT "WalkthroughAskLog_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
