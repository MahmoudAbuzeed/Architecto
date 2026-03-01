-- Learn Gamification Migration
-- Tables created via db push; this file baselines the migration

ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "currentStreak" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "longestStreak" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "LearnerProfile" ADD COLUMN IF NOT EXISTS "lastActivityAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "LearnChallenge" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug TEXT UNIQUE NOT NULL,
  "topicSlug" TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'easy',
  "starterCode" JSONB NOT NULL DEFAULT '{}',
  "solutionCode" JSONB,
  hints TEXT[] NOT NULL DEFAULT '{}',
  "order" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnTestCase" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "challengeId" TEXT NOT NULL REFERENCES "LearnChallenge"(id) ON DELETE CASCADE,
  input TEXT NOT NULL,
  "expectedOutput" TEXT NOT NULL,
  "isHidden" BOOLEAN NOT NULL DEFAULT false,
  "order" INTEGER NOT NULL DEFAULT 0,
  explanation TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnChallengeSubmission" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "challengeId" TEXT NOT NULL REFERENCES "LearnChallenge"(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  "testCasesPassed" INTEGER NOT NULL DEFAULT 0,
  "totalTestCases" INTEGER NOT NULL DEFAULT 0,
  results JSONB,
  "isSubmission" BOOLEAN NOT NULL DEFAULT false,
  "xpAwarded" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnQuiz" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "topicSlug" TEXT NOT NULL,
  phase INTEGER NOT NULL DEFAULT 2,
  "order" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "LearnQuizQuestion" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "quizId" TEXT NOT NULL REFERENCES "LearnQuiz"(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'MCQ',
  options JSONB NOT NULL DEFAULT '[]',
  "correctAnswer" TEXT NOT NULL,
  explanation TEXT NOT NULL,
  "codeSnippet" TEXT,
  "order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "LearnQuizAttempt" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "quizId" TEXT NOT NULL REFERENCES "LearnQuiz"(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '{}',
  score INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  "xpAwarded" INTEGER NOT NULL DEFAULT 0,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "TopicMastery" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "topicSlug" TEXT NOT NULL,
  "masteryLevel" TEXT NOT NULL DEFAULT 'LEARNED',
  "easeFactor" DOUBLE PRECISION NOT NULL DEFAULT 2.5,
  interval INTEGER NOT NULL DEFAULT 1,
  "reviewCount" INTEGER NOT NULL DEFAULT 0,
  "correctCount" INTEGER NOT NULL DEFAULT 0,
  "lastReviewedAt" TIMESTAMP(3),
  "nextReviewAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", "topicSlug")
);

CREATE TABLE IF NOT EXISTS "LearnLeaderboard" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'SYSTEM_DESIGN',
  "totalXp" INTEGER NOT NULL DEFAULT 0,
  "topicsCompleted" INTEGER NOT NULL DEFAULT 0,
  "challengesSolved" INTEGER NOT NULL DEFAULT 0,
  "quizAccuracy" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "quizAttempts" INTEGER NOT NULL DEFAULT 0,
  "quizCorrect" INTEGER NOT NULL DEFAULT 0,
  "currentStreak" INTEGER NOT NULL DEFAULT 0,
  "longestStreak" INTEGER NOT NULL DEFAULT 0,
  "reviewsMastered" INTEGER NOT NULL DEFAULT 0,
  "lastActivityAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", category)
);

CREATE TABLE IF NOT EXISTS "Achievement" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Trophy',
  category TEXT NOT NULL DEFAULT 'LEARNING',
  "xpReward" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "AchievementUnlock" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "achievementId" TEXT NOT NULL REFERENCES "Achievement"(id) ON DELETE CASCADE,
  "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", "achievementId")
);

CREATE TABLE IF NOT EXISTS "DailyChallenge" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  date TEXT UNIQUE NOT NULL,
  "challengeId" TEXT NOT NULL REFERENCES "LearnChallenge"(id),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
