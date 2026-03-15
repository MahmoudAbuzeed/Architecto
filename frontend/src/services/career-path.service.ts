import api from './api';
import type { CareerPath, CareerPathTopic, CareerPathAssignment, CareerLevel, LearnCategory, GeneratedPathPreview } from '@/types';

export interface CreateCareerPathInput {
  name: string;
  description?: string;
  teamId?: string;
  topics?: Omit<CareerPathTopic, 'id' | 'careerPathId' | 'createdAt'>[];
}

export const careerPathService = {
  async createCareerPath(input: CreateCareerPathInput): Promise<CareerPath> {
    const { data } = await api.post('/career-paths', input);
    return data;
  },

  async getMyCareerPaths(): Promise<CareerPath[]> {
    const { data } = await api.get('/career-paths');
    return data;
  },

  async getTeamCareerPaths(teamId: string): Promise<CareerPath[]> {
    const { data } = await api.get(`/career-paths/team/${teamId}`);
    return data;
  },

  async getCareerPathById(id: string): Promise<CareerPath> {
    const { data } = await api.get(`/career-paths/${id}`);
    return data;
  },

  async updateCareerPath(id: string, data: { name?: string; description?: string }): Promise<CareerPath> {
    const { data: result } = await api.patch(`/career-paths/${id}`, data);
    return result;
  },

  async updateTopics(id: string, topics: Omit<CareerPathTopic, 'id' | 'careerPathId' | 'createdAt'>[]): Promise<CareerPath> {
    const { data } = await api.put(`/career-paths/${id}/topics`, { topics });
    return data;
  },

  async assignUsers(id: string, userIds: string[]): Promise<{ assigned: number }> {
    const { data } = await api.post(`/career-paths/${id}/assign`, { userIds });
    return data;
  },

  async unassignUser(id: string, targetUserId: string): Promise<void> {
    await api.delete(`/career-paths/${id}/assign/${targetUserId}`);
  },

  async getProgress(id: string): Promise<CareerPathAssignment | null> {
    const { data } = await api.get(`/career-paths/${id}/progress`);
    return data;
  },

  async updateProgress(id: string, completedTopicSlug: string): Promise<CareerPathAssignment> {
    const { data } = await api.post(`/career-paths/${id}/progress`, { completedTopicSlug });
    return data;
  },

  async deleteCareerPath(id: string): Promise<void> {
    await api.delete(`/career-paths/${id}`);
  },

  async generatePath(
    track: LearnCategory,
    currentLevel: CareerLevel,
    targetLevel: CareerLevel,
    goal?: string,
  ): Promise<GeneratedPathPreview> {
    const { data } = await api.post('/career-paths/generate', {
      track,
      currentLevel,
      targetLevel,
      goal,
    });
    return data;
  },

  async saveGeneratedPath(
    pathData: GeneratedPathPreview,
    teamId?: string,
    assignUserIds?: string[],
  ): Promise<{ id: string; name: string; slug: string }> {
    const { data } = await api.post('/career-paths/generate/save', {
      ...pathData,
      teamId,
      assignUserIds,
    });
    return data;
  },
};
