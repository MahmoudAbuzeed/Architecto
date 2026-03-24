import api from './api';
import type { CategoriesResponse, LearnerProgress, LearningTopic, GeneratedTopic, TopicSearchResult, LearnChallenge, QuizWithQuestions, QuizSubmitResult, AchievementWithStatus, LearnLeaderboardEntry, TopicMastery, LearnAnalytics, AllCategoryDailyChallenges, CategoryDailyChallenge } from '@/types';

export const learnService = {
  async getCategories(track?: string): Promise<CategoriesResponse> {
    const { data } = await api.get('/learn/categories', { params: track ? { track } : {} });
    return data;
  },

  async getProfile(category?: string): Promise<LearnerProgress> {
    const { data } = await api.get('/learn/profile', { params: { category } });
    return data;
  },

  async startAssessment(category?: string): Promise<{ sessionId: string }> {
    const { data } = await api.post('/learn/assess', { category });
    return data;
  },

  async skipAssessment(category?: string): Promise<{ profile?: unknown; category?: string }> {
    const { data } = await api.post('/learn/assess/skip', { category });
    return data;
  },

  async updatePath(category: string, topicOrder: string[]): Promise<void> {
    await api.patch('/learn/path', { category, topicOrder });
  },

  async completeAssessment(body: {
    sessionId: string;
    level: string;
    strengths: string[];
    weaknesses: string[];
    recommendedTopics: string[];
    notes: string;
    category?: string;
  }) {
    const { data } = await api.post('/learn/assess/complete', body);
    return data;
  },

  async getTopics(category?: string): Promise<LearningTopic[]> {
    const { data } = await api.get('/learn/topics', { params: { category } });
    return data;
  },

  async getTopicBySlug(slug: string): Promise<LearningTopic | null> {
    const { data } = await api.get(`/learn/topic/${slug}`);
    return data;
  },

  async startTopic(slug: string, category?: string, language?: string, forceNew?: boolean, difficultyTier?: string, isDeepDive?: boolean): Promise<{ sessionId: string; topic: LearningTopic }> {
    const { data } = await api.post(`/learn/topics/${slug}/start`, { category: category ?? undefined, language, forceNew, difficultyTier, isDeepDive });
    return data;
  },

  async completeTopic(slug: string, xpEarned?: number, category?: string) {
    const { data } = await api.post(`/learn/topics/${slug}/complete`, { xpEarned, category });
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

  async searchTopics(query: string): Promise<TopicSearchResult> {
    const { data } = await api.post('/learn/topics/search', { query });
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

  async startGeneratedTopic(slug: string, language?: string): Promise<{ sessionId: string; topic: GeneratedTopic; levelWarning: string | null }> {
    const { data } = await api.post(`/learn/topics/generated/${slug}/start`, { language });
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

  // ─── Daily Challenges (per-category) ────────────────────────────────

  async getAllDailyChallenges(): Promise<AllCategoryDailyChallenges> {
    const { data } = await api.get('/learn/daily');
    return data;
  },

  async getDailyChallengeForCategory(category: string): Promise<CategoryDailyChallenge | null> {
    const { data } = await api.get(`/learn/daily/${category}`);
    return data;
  },

  async submitDailyQuiz(dailyChallengeId: string, answers: Record<string, string>) {
    const { data } = await api.post(`/learn/daily/${dailyChallengeId}/submit`, { answers });
    return data as { score: number; total: number; xpAwarded: number; results: Array<{ questionId: string; question: string; userAnswer: string; correctAnswer?: string; isCorrect: boolean; explanation?: string }> };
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
