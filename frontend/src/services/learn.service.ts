import api from './api';
import type { CategoryMeta, LearnerProgress, LearningTopic, GeneratedTopic, TopicSearchResult } from '@/types';

export const learnService = {
  async getCategories(): Promise<CategoryMeta[]> {
    const { data } = await api.get('/learn/categories');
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

  async skipAssessment(category?: string): Promise<{ sessionId: string }> {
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

  async startTopic(slug: string, category?: string): Promise<{ sessionId: string; topic: LearningTopic }> {
    const { data } = await api.post(`/learn/topics/${slug}/start`, { category });
    return data;
  },

  async completeTopic(slug: string, xpEarned?: number, category?: string) {
    const { data } = await api.post(`/learn/topics/${slug}/complete`, { xpEarned, category });
    return data;
  },

  async searchTopics(query: string): Promise<TopicSearchResult> {
    const { data } = await api.post('/learn/topics/search', { query });
    return data;
  },

  async generateTopic(topicRequest: string): Promise<GeneratedTopic> {
    const { data } = await api.post('/learn/topics/generate', { topicRequest });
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

  async startGeneratedTopic(slug: string): Promise<{ sessionId: string; topic: GeneratedTopic }> {
    const { data } = await api.post(`/learn/topics/generated/${slug}/start`);
    return data;
  },
};
