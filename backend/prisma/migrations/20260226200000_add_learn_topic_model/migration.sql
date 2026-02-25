-- CreateTable
CREATE TABLE "LearnTopic" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN',
    "level" "LearnerLevel" NOT NULL DEFAULT 'BEGINNER',
    "order" INTEGER NOT NULL DEFAULT 0,
    "estimatedMinutes" INTEGER NOT NULL DEFAULT 30,
    "learningObjectives" TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearnTopic_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearnTopic_slug_key" ON "LearnTopic"("slug");

-- CreateIndex
CREATE INDEX "LearnTopic_category_level_order_idx" ON "LearnTopic"("category", "level", "order");

-- CreateIndex
CREATE INDEX "LearnTopic_category_isActive_idx" ON "LearnTopic"("category", "isActive");
