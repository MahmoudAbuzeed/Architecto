-- CreateTable (IF NOT EXISTS: 20260226180000_repair_prod_schema may have already created it)
CREATE TABLE IF NOT EXISTS "LearnTopic" (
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

CREATE UNIQUE INDEX IF NOT EXISTS "LearnTopic_slug_key"                ON "LearnTopic"("slug");
CREATE INDEX IF NOT EXISTS        "LearnTopic_category_level_order_idx" ON "LearnTopic"("category", "level", "order");
CREATE INDEX IF NOT EXISTS        "LearnTopic_category_isActive_idx"    ON "LearnTopic"("category", "isActive");
