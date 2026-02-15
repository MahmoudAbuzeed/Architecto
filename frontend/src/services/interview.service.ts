import api from './api';
import type {
  InterviewQuestion,
  InterviewResult,
  InterviewStats,
  LeaderboardEntry,
  UserRank,
} from '../types';

export const interviewService = {
  async getQuestions(): Promise<InterviewQuestion[]> {
    const { data } = await api.get('/interview/questions');
    return data;
  },

  async startInterview(questionSlug: string): Promise<{ sessionId: string; question: InterviewQuestion }> {
    const { data } = await api.post(`/interview/start/${questionSlug}`);
    return data;
  },

  async getResults(): Promise<InterviewResult[]> {
    const { data } = await api.get('/interview/results');
    return data;
  },

  async getResult(resultId: string): Promise<InterviewResult> {
    const { data } = await api.get(`/interview/results/${resultId}`);
    return data;
  },

  async getStats(): Promise<InterviewStats> {
    const { data } = await api.get('/interview/stats');
    return data;
  },

  async getLeaderboard(
    sortBy: 'averageScore' | 'bestScore' | 'totalInterviews' = 'averageScore',
    limit = 50,
  ): Promise<LeaderboardEntry[]> {
    const { data } = await api.get('/interview/leaderboard', {
      params: { sortBy, limit },
    });
    return data;
  },

  async getMyRank(): Promise<UserRank | null> {
    const { data } = await api.get('/interview/leaderboard/me');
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
