-- CreateTable
CREATE TABLE "LearnPromptVersion" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearnPromptVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearnConversationContext" (
    "id" TEXT NOT NULL,
    "contextKey" TEXT NOT NULL,
    "promptVersionId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "difficulty" TEXT,
    "isDeepDive" BOOLEAN NOT NULL DEFAULT false,
    "isGeneratedTopic" BOOLEAN NOT NULL DEFAULT false,
    "totalNodes" INTEGER NOT NULL DEFAULT 0,
    "totalHits" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearnConversationContext_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearnConversationNode" (
    "id" TEXT NOT NULL,
    "contextId" TEXT NOT NULL,
    "parentNodeId" TEXT,
    "lookupKey" TEXT NOT NULL,
    "userMessageHash" TEXT NOT NULL,
    "userMessageSample" TEXT,
    "assistantContent" TEXT NOT NULL,
    "turnIndex" INTEGER NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "totalTokens" INTEGER NOT NULL,
    "modelUsed" TEXT NOT NULL,
    "hitCount" INTEGER NOT NULL DEFAULT 0,
    "lastHitAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearnConversationNode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearnSessionCacheState" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "contextId" TEXT NOT NULL,
    "currentNodeId" TEXT,
    "hitsThisSession" INTEGER NOT NULL DEFAULT 0,
    "missesThisSession" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearnSessionCacheState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearnCacheInvalidation" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "scopeValue" TEXT,
    "invalidatedBy" TEXT,
    "reason" TEXT,
    "rowsAffected" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearnCacheInvalidation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearnPromptVersion_version_key" ON "LearnPromptVersion"("version");

-- CreateIndex
CREATE INDEX "LearnPromptVersion_category_isActive_idx" ON "LearnPromptVersion"("category", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "LearnConversationContext_contextKey_key" ON "LearnConversationContext"("contextKey");

-- CreateIndex
CREATE INDEX "LearnConversationContext_topicSlug_level_language_idx" ON "LearnConversationContext"("topicSlug", "level", "language");

-- CreateIndex
CREATE INDEX "LearnConversationContext_category_topicSlug_idx" ON "LearnConversationContext"("category", "topicSlug");

-- CreateIndex
CREATE INDEX "LearnConversationContext_promptVersionId_idx" ON "LearnConversationContext"("promptVersionId");

-- CreateIndex
CREATE INDEX "LearnConversationNode_contextId_turnIndex_idx" ON "LearnConversationNode"("contextId", "turnIndex");

-- CreateIndex
CREATE INDEX "LearnConversationNode_parentNodeId_idx" ON "LearnConversationNode"("parentNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "LearnConversationNode_contextId_lookupKey_key" ON "LearnConversationNode"("contextId", "lookupKey");

-- CreateIndex
CREATE UNIQUE INDEX "LearnSessionCacheState_sessionId_key" ON "LearnSessionCacheState"("sessionId");

-- CreateIndex
CREATE INDEX "LearnSessionCacheState_contextId_idx" ON "LearnSessionCacheState"("contextId");

-- CreateIndex
CREATE INDEX "LearnSessionCacheState_currentNodeId_idx" ON "LearnSessionCacheState"("currentNodeId");

-- CreateIndex
CREATE INDEX "LearnCacheInvalidation_scope_createdAt_idx" ON "LearnCacheInvalidation"("scope", "createdAt");

-- AddForeignKey
ALTER TABLE "LearnConversationContext" ADD CONSTRAINT "LearnConversationContext_promptVersionId_fkey" FOREIGN KEY ("promptVersionId") REFERENCES "LearnPromptVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearnConversationNode" ADD CONSTRAINT "LearnConversationNode_contextId_fkey" FOREIGN KEY ("contextId") REFERENCES "LearnConversationContext"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearnConversationNode" ADD CONSTRAINT "LearnConversationNode_parentNodeId_fkey" FOREIGN KEY ("parentNodeId") REFERENCES "LearnConversationNode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearnSessionCacheState" ADD CONSTRAINT "LearnSessionCacheState_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DesignSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearnSessionCacheState" ADD CONSTRAINT "LearnSessionCacheState_contextId_fkey" FOREIGN KEY ("contextId") REFERENCES "LearnConversationContext"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearnSessionCacheState" ADD CONSTRAINT "LearnSessionCacheState_currentNodeId_fkey" FOREIGN KEY ("currentNodeId") REFERENCES "LearnConversationNode"("id") ON DELETE SET NULL ON UPDATE CASCADE;
