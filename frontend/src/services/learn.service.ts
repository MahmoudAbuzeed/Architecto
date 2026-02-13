import api from './api';
import type { LearnerProgress, LearningTopic } from '@/types';

export const learnService = {
  /**
   * Get the learner's profile and progress.
   */
  async getProfile(): Promise<LearnerProgress> {
    const { data } = await api.get('/learn/profile');
    return data;
  },

  /**
   * Start an assessment session.
   */
  async startAssessment(): Promise<{ sessionId: string }> {
    const { data } = await api.post('/learn/assess');
    return data;
  },

  /**
   * Complete assessment with parsed data.
   */
  async completeAssessment(body: {
    sessionId: string;
    level: string;
    strengths: string[];
    weaknesses: string[];
    recommendedTopics: string[];
    notes: string;
  }) {
    const { data } = await api.post('/learn/assess/complete', body);
    return data;
  },

  /**
   * Get curriculum with completion status.
   */
  async getTopics(): Promise<LearningTopic[]> {
    const { data } = await api.get('/learn/topics');
    return data;
  },

  /**
   * Start a topic learning session.
   */
  async startTopic(slug: string): Promise<{ sessionId: string; topic: LearningTopic }> {
    const { data } = await api.post(`/learn/topics/${slug}/start`);
    return data;
  },

  /**
   * Mark a topic as completed.
   */
  async completeTopic(slug: string, xpEarned?: number) {
    const { data } = await api.post(`/learn/topics/${slug}/complete`, { xpEarned });
    return data;
  },
};
