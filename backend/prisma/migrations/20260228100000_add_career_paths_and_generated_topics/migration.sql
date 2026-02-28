-- CreateTable
CREATE TABLE "GeneratedTopic" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "LearnCategory" NOT NULL DEFAULT 'SYSTEM_DESIGN',
    "level" "LearnerLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "estimatedMinutes" INTEGER NOT NULL DEFAULT 30,
    "learningObjectives" TEXT[],
    "createdById" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneratedTopic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerPath" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdById" TEXT NOT NULL,
    "teamId" TEXT,
    "isPersonal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CareerPath_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerPathTopic" (
    "id" TEXT NOT NULL,
    "careerPathId" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "topicTitle" TEXT NOT NULL,
    "topicCategory" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isGenerated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerPathTopic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerPathAssignment" (
    "id" TEXT NOT NULL,
    "careerPathId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "progress" JSONB,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CareerPathAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GeneratedTopic_slug_key" ON "GeneratedTopic"("slug");

-- CreateIndex
CREATE INDEX "GeneratedTopic_createdById_idx" ON "GeneratedTopic"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "CareerPath_slug_key" ON "CareerPath"("slug");

-- CreateIndex
CREATE INDEX "CareerPath_teamId_idx" ON "CareerPath"("teamId");

-- CreateIndex
CREATE INDEX "CareerPath_createdById_idx" ON "CareerPath"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "CareerPathTopic_careerPathId_topicSlug_key" ON "CareerPathTopic"("careerPathId", "topicSlug");

-- CreateIndex
CREATE INDEX "CareerPathTopic_careerPathId_order_idx" ON "CareerPathTopic"("careerPathId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "CareerPathAssignment_careerPathId_userId_key" ON "CareerPathAssignment"("careerPathId", "userId");

-- AddForeignKey
ALTER TABLE "GeneratedTopic" ADD CONSTRAINT "GeneratedTopic_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerPath" ADD CONSTRAINT "CareerPath_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerPath" ADD CONSTRAINT "CareerPath_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerPathTopic" ADD CONSTRAINT "CareerPathTopic_careerPathId_fkey" FOREIGN KEY ("careerPathId") REFERENCES "CareerPath"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerPathAssignment" ADD CONSTRAINT "CareerPathAssignment_careerPathId_fkey" FOREIGN KEY ("careerPathId") REFERENCES "CareerPath"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerPathAssignment" ADD CONSTRAINT "CareerPathAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
