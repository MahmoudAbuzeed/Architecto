-- Replace chat-based assessment with cached MCQ flow.
-- AssessmentQuestionSet caches AI-generated 6-question sets per (category, language).
-- AssessmentQuestion stores each MCQ.
-- AssessmentAttempt records the user's answers + computed level for analytics.

CREATE TABLE "AssessmentQuestionSet" (
    "id"        TEXT NOT NULL,
    "category"  "LearnCategory" NOT NULL,
    "language"  TEXT NOT NULL DEFAULT 'en',
    "version"   INTEGER NOT NULL DEFAULT 1,
    "isActive"  BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssessmentQuestionSet_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AssessmentQuestionSet_category_language_version_key"
    ON "AssessmentQuestionSet"("category", "language", "version");

CREATE INDEX "AssessmentQuestionSet_category_language_isActive_idx"
    ON "AssessmentQuestionSet"("category", "language", "isActive");

CREATE TABLE "AssessmentQuestion" (
    "id"            TEXT NOT NULL,
    "setId"         TEXT NOT NULL,
    "order"         INTEGER NOT NULL,
    "question"      TEXT NOT NULL,
    "options"       JSONB NOT NULL,
    "correctAnswer" TEXT NOT NULL,
    "explanation"   TEXT NOT NULL,
    "difficulty"    TEXT NOT NULL,
    CONSTRAINT "AssessmentQuestion_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AssessmentQuestion_setId_order_idx"
    ON "AssessmentQuestion"("setId", "order");

ALTER TABLE "AssessmentQuestion"
    ADD CONSTRAINT "AssessmentQuestion_setId_fkey"
    FOREIGN KEY ("setId") REFERENCES "AssessmentQuestionSet"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "AssessmentAttempt" (
    "id"          TEXT NOT NULL,
    "userId"      TEXT NOT NULL,
    "setId"       TEXT NOT NULL,
    "category"    "LearnCategory" NOT NULL,
    "answers"     JSONB NOT NULL,
    "score"       INTEGER NOT NULL,
    "level"       "LearnerLevel" NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssessmentAttempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AssessmentAttempt_userId_category_completedAt_idx"
    ON "AssessmentAttempt"("userId", "category", "completedAt");

ALTER TABLE "AssessmentAttempt"
    ADD CONSTRAINT "AssessmentAttempt_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AssessmentAttempt"
    ADD CONSTRAINT "AssessmentAttempt_setId_fkey"
    FOREIGN KEY ("setId") REFERENCES "AssessmentQuestionSet"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
