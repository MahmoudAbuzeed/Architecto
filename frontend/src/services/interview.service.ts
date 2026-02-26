import api from './api';
import type {
  InterviewQuestion,
  InterviewResult,
  InterviewStats,
  LeaderboardEntry,
  UserRank,
} from '../types';

export const interviewService = {
  async getQuestions(category?: string): Promise<InterviewQuestion[]> {
    const { data } = await api.get('/interview/questions', { params: { category } });
    return data;
  },

  async startInterview(questionSlug: string): Promise<{ sessionId: string; question: InterviewQuestion }> {
    const { data } = await api.post(`/interview/start/${questionSlug}`);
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
    limit = 50,
    category?: string,
  ): Promise<LeaderboardEntry[]> {
    const { data } = await api.get('/interview/leaderboard', {
      params: { sortBy, limit, category },
    });
    return data;
  },

  async getMyRank(category?: string): Promise<UserRank | null> {
    const { data } = await api.get('/interview/leaderboard/me', { params: { category } });
    return data;
  },

  async saveWhiteboard(sessionId: string, whiteboardData: Record<string, unknown>): Promise<void> {
    await api.put(`/interview/whiteboard/${sessionId}`, { data: whiteboardData });
  },

  async loadWhiteboard(sessionId: string): Promise<Record<string, unknown> | null> {
    const { data } = await api.get(`/interview/whiteboard/${sessionId}`);
    return data.whiteboardData ?? null;
  },
};
