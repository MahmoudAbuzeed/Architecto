-- CreateTable
CREATE TABLE "LearnFeedback" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" "LearnCategory" NOT NULL,
    "rating" INTEGER NOT NULL,
    "message" TEXT,
    "trigger" TEXT NOT NULL,
    "context" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearnFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LearnFeedback_userId_createdAt_idx" ON "LearnFeedback"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "LearnFeedback_category_idx" ON "LearnFeedback"("category");

-- AddForeignKey
ALTER TABLE "LearnFeedback" ADD CONSTRAINT "LearnFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
