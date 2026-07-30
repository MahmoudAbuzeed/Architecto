-- CreateTable
CREATE TABLE "MicroLesson" (
    "id" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "version" INTEGER NOT NULL DEFAULT 1,
    "title" TEXT NOT NULL,
    "hook" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "keyPoints" TEXT[],
    "questions" JSONB NOT NULL,
    "model" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MicroLesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MicroLessonAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "track" "LearningTrack" NOT NULL,
    "dateKey" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "score" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MicroLessonAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MicroLesson_topicSlug_language_isActive_idx" ON "MicroLesson"("topicSlug", "language", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "MicroLesson_topicSlug_language_version_key" ON "MicroLesson"("topicSlug", "language", "version");

-- CreateIndex
CREATE INDEX "MicroLessonAttempt_userId_completedAt_idx" ON "MicroLessonAttempt"("userId", "completedAt");

-- CreateIndex
CREATE UNIQUE INDEX "MicroLessonAttempt_userId_dateKey_key" ON "MicroLessonAttempt"("userId", "dateKey");

-- AddForeignKey
ALTER TABLE "MicroLessonAttempt" ADD CONSTRAINT "MicroLessonAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MicroLessonAttempt" ADD CONSTRAINT "MicroLessonAttempt_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "MicroLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
