import api from './api';
import type { AxiosRequestConfig } from 'axios';
import type {
  InterviewQuestion,
  InterviewResult,
  InterviewStats,
  LeaderboardEntry,
  UserRank,
} from '../types';

export type QuestionSortBy = 'difficulty' | 'title' | 'category' | 'estimatedMinutes' | 'usageCount';

export interface PaginatedQuestions {
  questions: InterviewQuestion[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  countsByDifficulty: { easy: number; medium: number; hard: number };
}

export const interviewService = {
  async getQuestions(
    category?: string,
    difficulty?: 'all' | 'easy' | 'medium' | 'hard',
    page = 1,
    limit = 12,
    sortBy: QuestionSortBy = 'difficulty',
  ): Promise<PaginatedQuestions> {
    const params: Record<string, string | number> = { page, limit, sortBy };
    if (category) params.category = category;
    if (difficulty && difficulty !== 'all') params.difficulty = difficulty;
    const { data } = await api.get('/interview/questions', { params });
    return data;
  },

  async startInterview(questionSlug: string, language?: string, config?: AxiosRequestConfig): Promise<{ sessionId: string; question: InterviewQuestion }> {
    const { data } = await api.post(`/interview/start/${questionSlug}`, { language }, config);
    return data;
  },

  async getSessionQuestion(sessionId: string): Promise<InterviewQuestion | null> {
    const { data } = await api.get(`/interview/session/${sessionId}/question`);
    return data;
  },

  async getResults(category?: string): Promise<InterviewResult[]> {
    const { data } = await api.get('/interview/results', { params: { category } });
    return data;
  },

  async getResult(resultId: string): Promise<InterviewResult> {
    const { data } = await api.get(`/interview/results/${resultId}`);
    return data;
  },

  async getStats(category?: string): Promise<InterviewStats> {
    const { data } = await api.get('/interview/stats', { params: { category } });
    return data;
  },

  async getLeaderboard(
    sortBy: 'averageScore' | 'bestScore' | 'totalInterviews' = 'averageScore',
    limit = 25,
    category?: string,
    page = 1,
  ): Promise<{
    entries: LeaderboardEntry[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { data } = await api.get('/interview/leaderboard', {
      params: { sortBy, limit, category, page },
    });
    return data;
  },

  async getMyRank(category?: string): Promise<UserRank | null> {
    const { data } = await api.get('/interview/leaderboard/me', { params: { category } });
    return data;
  },

  async saveWhiteboard(sessionId: string, whiteboardData: Record<string, unknown>): Promise<void> {
    // Debounced auto-save — failures show a "Save failed" chip, never a toast.
    await api.put(`/interview/whiteboard/${sessionId}`, { data: whiteboardData }, { suppressErrorToast: true });
  },

  async loadWhiteboard(sessionId: string): Promise<Record<string, unknown> | null> {
    // Background load — an empty whiteboard is a valid state, so stay silent.
    const { data } = await api.get(`/interview/whiteboard/${sessionId}`, { suppressErrorToast: true });
    return data.whiteboardData ?? null;
  },
};
