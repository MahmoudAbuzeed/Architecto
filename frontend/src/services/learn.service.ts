import type { AxiosRequestConfig } from 'axios';
import api from './api';
import type { CategoriesResponse, LearnerProgress, LearningTopic, GeneratedTopic, TopicSearchResult, GlobalSearchResult, LearnChallenge, QuizWithQuestions, QuizSubmitResult, AchievementWithStatus, LearnLeaderboardEntry, TopicMastery, LearnAnalytics } from '@/types';

export interface LeagueMemberRow {
  rank: number;
  userId: string;
  name: string;
  weeklyXp: number;
  isMe: boolean;
}
export interface StudyBuddy {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'BLOCKED';
  inviteCode: string | null;
  buddyName: string | null;
  sharedStreak: { current: number; longest: number } | null;
  coopQuest: {
    goalType: string;
    goalTarget: number;
    progress: number;
    completed: boolean;
  } | null;
  canNudge: boolean;
}
export interface MyLeagueResponse {
  enabled: boolean;
  league?: {
    tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';
    weekStart: string;
    size: number;
    promoteCutoff: number;
    demoteCutoff: number;
    myRank: number | null;
    members: LeagueMemberRow[];
  } | null;
}

/**
 * If the error is a curriculum-lock 403 (TOPIC_LOCKED) thrown by startTopic,
 * return its user-facing message; otherwise null. Keeps the "why is this
 * locked?" message consistent across every entry point (search, career path,
 * next-topic) instead of each caller swallowing the 403 silently.
 */
export function getTopicLockedMessage(error: unknown): string | null {
  const data = (error as { response?: { data?: { code?: string; message?: string } } })
    ?.response?.data;
  if (data?.code === 'TOPIC_LOCKED') {
    return data.message ?? 'This topic is locked. Keep progressing to unlock it.';
  }
  return null;
}

/** A design challenge surfaced after completing a topic (Learn → Design bridge). */
export interface SuggestedChallenge {
  id: string;
  title: string;
  prompt: string;
  category: string;
  difficultyTier: 'learn' | 'challenge' | 'expert';
  relatedTopicSlugs: string[];
  /** Concrete requirements a strong answer must address. */
  rubric: string[];
}

export interface CompleteTopicResult {
  profile: LearnerProgress;
  nextTopic: LearningTopic | null;
  suggestedChallenge: SuggestedChallenge | null;
}

export interface Capstone {
  id: string;
  title: string;
  description: string;
  totalTopics: number;
  completedCount: number;
  unlocked: boolean;
  topics: { slug: string; title: string; completed: boolean }[];
  challenge: SuggestedChallenge | null;
}

/** Progress through the user's first full Learn → Design loop. */
export interface FirstLoopProgress {
  learned: boolean;
  built: boolean;
  graded: boolean;
  /** Session to continue with for the build / grade / compare steps. */
  challengeSessionId: string | null;
}

export const learnService = {
  async getCategories(track?: string): Promise<CategoriesResponse> {
    const { data } = await api.get('/learn/categories', { params: track ? { track } : {} });
    return data;
  },

  async getProfile(category?: string): Promise<LearnerProgress> {
    const { data } = await api.get('/learn/profile', { params: { category } });
    return data;
  },

  async getAssessmentMCQ(
    category: string,
    language?: string,
  ): Promise<{
    setId: string;
    category: string;
    language: string;
    questions: Array<{
      id: string;
      order: number;
      question: string;
      options: string[];
      difficulty: 'easy' | 'medium' | 'hard';
    }>;
  }> {
    const { data } = await api.get('/learn/assess/mcq', {
      params: { category, language },
    });
    return data;
  },

  async submitAssessmentMCQ(body: {
    setId: string;
    category: string;
    dialect?: string;
    answers: Record<string, string>;
  }, config?: AxiosRequestConfig): Promise<{
    score: number;
    level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    results: Array<{
      questionId: string;
      correct: boolean;
      correctAnswer: string;
      explanation: string;
      difficulty: 'easy' | 'medium' | 'hard';
    }>;
  }> {
    const { data } = await api.post('/learn/assess/mcq/submit', body, config);
    return data;
  },

  async skipAssessment(
    category?: string,
    language?: string,
    dialect?: string,
  ): Promise<{ profile?: unknown; category?: string }> {
    const { data } = await api.post('/learn/assess/skip', { category, language, dialect });
    return data;
  },

  async updatePath(category: string, topicOrder: string[]): Promise<void> {
    await api.patch('/learn/path', { category, topicOrder });
  },

  async getTopics(category?: string): Promise<LearningTopic[]> {
    const { data } = await api.get('/learn/topics', { params: { category } });
    return data;
  },

  async getTopicBySlug(slug: string): Promise<LearningTopic | null> {
    const { data } = await api.get(`/learn/topic/${slug}`);
    return data;
  },

  async startTopic(slug: string, category?: string, language?: string, forceNew?: boolean, difficultyTier?: string, isDeepDive?: boolean, pathId?: string, config?: AxiosRequestConfig): Promise<{ sessionId: string; topic: LearningTopic }> {
    const { data } = await api.post(`/learn/topics/${slug}/start`, { category: category ?? undefined, language, forceNew, difficultyTier, isDeepDive, pathId }, config);
    return data;
  },

  async completeTopic(slug: string, xpEarned?: number, category?: string): Promise<CompleteTopicResult> {
    const { data } = await api.post(`/learn/topics/${slug}/complete`, { xpEarned, category });
    return data;
  },

  /** Catalogue of design practice challenges (Design dashboard browser). */
  async getDesignChallenges(): Promise<SuggestedChallenge[]> {
    const { data } = await api.get('/learn/design-challenges');
    return data;
  },

  /** Capstone projects for a category, with progress + the build challenge. */
  async getCapstones(category?: string): Promise<Capstone[]> {
    const { data } = await api.get('/learn/capstones', { params: { category } });
    return data;
  },

  /** Progress through the user's first Learn → Build → Graded → Compare loop. */
  async getFirstLoopProgress(): Promise<FirstLoopProgress> {
    const { data } = await api.get('/learn/first-loop');
    return data;
  },

  async completeDeepDive(slug: string, xpEarned?: number, category?: string) {
    const { data } = await api.post(`/learn/topics/${slug}/complete-deep-dive`, { xpEarned, category });
    return data;
  },

  async getChallengeParts(challengeId: string) {
    const { data } = await api.get(`/learn/challenges/${challengeId}/parts`);
    return data;
  },

  async recordExerciseResult(sessionId: string, correct: boolean, xp: number): Promise<{ exercisesCompleted: number; exercisesCorrect: number; exerciseXpAwarded: number }> {
    const { data } = await api.post('/learn/exercise-result', { sessionId, correct, xp });
    return data;
  },

  async searchTopics(query: string, category?: string): Promise<TopicSearchResult> {
    const { data } = await api.post('/learn/topics/search', { query, category });
    return data;
  },

  // Dashboard "what do you want to learn?" search — track-grouped results across
  // the whole catalogue + the user's generated topics, with per-track access.
  async searchTopicsGlobal(query: string): Promise<GlobalSearchResult> {
    const { data } = await api.post('/learn/topics/search-global', { query });
    return data;
  },

  async generateTopic(topicRequest: string, category?: string): Promise<GeneratedTopic> {
    const { data } = await api.post('/learn/topics/generate', { topicRequest, category });
    return data;
  },

  async getMyGeneratedTopics(): Promise<GeneratedTopic[]> {
    const { data } = await api.get('/learn/topics/generated');
    return data;
  },

  async getGeneratedTopicBySlug(slug: string): Promise<GeneratedTopic | null> {
    const { data } = await api.get(`/learn/topics/generated/${slug}`);
    return data;
  },

  async startGeneratedTopic(slug: string, language?: string, config?: AxiosRequestConfig): Promise<{ sessionId: string; topic: GeneratedTopic; levelWarning: string | null }> {
    const { data } = await api.post(`/learn/topics/generated/${slug}/start`, { language }, config);
    return data;
  },

  // ─── Challenges ────────────────────────────────────────────────────

  async getChallenges(topicSlug: string): Promise<LearnChallenge[]> {
    const { data } = await api.get('/learn/challenges', { params: { topicSlug } });
    return data;
  },

  async runChallenge(challengeId: string, language: string, code: string) {
    const { data } = await api.post(`/learn/challenges/${challengeId}/run`, { language, code });
    return data;
  },

  async submitChallenge(challengeId: string, language: string, code: string) {
    const { data } = await api.post(`/learn/challenges/${challengeId}/submit`, { language, code });
    return data;
  },

  // ─── Quizzes ───────────────────────────────────────────────────────

  async getQuiz(topicSlug: string, phase: number): Promise<QuizWithQuestions | null> {
    const { data } = await api.get('/learn/quiz', { params: { topicSlug, phase } });
    return data;
  },

  async submitQuiz(quizId: string, answers: Record<string, string>): Promise<QuizSubmitResult> {
    const { data } = await api.post(`/learn/quiz/${quizId}/submit`, { answers });
    return data;
  },

  // ─── Spaced Repetition ─────────────────────────────────────────────

  async getDueReviews(category?: string): Promise<Array<{ topicSlug: string; masteryLevel: string; nextReviewAt: string; daysDue: number }>> {
    const { data } = await api.get('/learn/reviews/due', { params: { category } });
    return data;
  },

  async submitReview(topicSlug: string, quality: number): Promise<{ masteryLevel: string; nextReviewAt: string; xpAwarded: number }> {
    const { data } = await api.post(`/learn/reviews/${topicSlug}`, { quality });
    return data;
  },

  async getMasteries(): Promise<Record<string, TopicMastery>> {
    const { data } = await api.get('/learn/masteries');
    return data;
  },

  async getGlobalStreak(): Promise<{
    currentStreak: number;
    longestStreak: number;
    lastActiveDay: string | null;
    freezesAvailable: number;
    activeToday: boolean;
  }> {
    const { data } = await api.get('/learn/streak/global');
    return data;
  },

  // ─── Leagues ───────────────────────────────────────────────────────
  async getMyLeague(): Promise<MyLeagueResponse> {
    const { data } = await api.get('/learn/leagues/me');
    return data;
  },

  async setLeaguesEnabled(enabled: boolean): Promise<void> {
    await api.post('/learn/leagues/preference', { enabled });
  },

  // ─── Study Buddy ────────────────────────────────────────────────────
  async getBuddies(): Promise<StudyBuddy[]> {
    const { data } = await api.get('/learn/buddies');
    return data;
  },
  async inviteBuddy(): Promise<{ link: string; inviteCode: string }> {
    const { data } = await api.post('/learn/buddies/invite');
    return data;
  },
  async acceptBuddy(inviteCode: string): Promise<void> {
    await api.post('/learn/buddies/accept', { inviteCode });
  },
  async nudgeBuddy(id: string): Promise<{ ok: boolean; reason?: string }> {
    const { data } = await api.post(`/learn/buddies/${id}/nudge`);
    return data;
  },
  async removeBuddy(id: string): Promise<void> {
    await api.delete(`/learn/buddies/${id}`);
  },

  // ─── Leaderboard ───────────────────────────────────────────────────

  async getLeaderboard(category?: string): Promise<LearnLeaderboardEntry[]> {
    const { data } = await api.get('/learn/leaderboard', { params: { category } });
    return data;
  },

  async getMyRank(category?: string): Promise<LearnLeaderboardEntry & { rank: number } | null> {
    const { data } = await api.get('/learn/leaderboard/me', { params: { category } });
    return data;
  },

  // ─── Achievements ──────────────────────────────────────────────────

  async getAchievements(): Promise<AchievementWithStatus[]> {
    const { data } = await api.get('/learn/achievements');
    return data;
  },

  async checkAchievements(): Promise<AchievementWithStatus[]> {
    const { data } = await api.post('/learn/achievements/check');
    return data;
  },

  // ─── Analytics ─────────────────────────────────────────────────────

  async getAnalytics(): Promise<LearnAnalytics> {
    const { data } = await api.get('/learn/analytics');
    return data;
  },

  // ─── Streak ────────────────────────────────────────────────────────

  async updateStreak(category: string) {
    const { data } = await api.post('/learn/streak', { category });
    return data;
  },

  async refreshLeaderboard() {
    const { data } = await api.post('/learn/leaderboard/refresh');
    return data;
  },

  async getFlashcards(slug: string): Promise<{ id: string; front: string; back: string; difficulty: string }[]> {
    const { data } = await api.get(`/learn/topics/${slug}/flashcards`);
    return data;
  },

  async getTeamLeaderboard(category?: string): Promise<LearnLeaderboardEntry[]> {
    const { data } = await api.get('/learn/leaderboard/team', { params: { category } });
    return data;
  },

  async submitLearnFeedback(body: {
    category: string;
    rating: number;
    message?: string;
    trigger: string;
    context?: Record<string, unknown>;
  }): Promise<{ ok: boolean }> {
    const { data } = await api.post('/learn/feedback', body);
    return data;
  },

  async canShowFeedback(): Promise<{ canShow: boolean }> {
    const { data } = await api.get('/learn/feedback/can-show');
    return data;
  },
};
