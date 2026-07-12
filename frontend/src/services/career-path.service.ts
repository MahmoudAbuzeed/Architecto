import api from './api';
import type { AxiosRequestConfig } from 'axios';
import { tokenStorage } from '@/lib/tokenStorage';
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

  /**
   * Streaming twin of generatePath. Generating a full curriculum can outlast
   * CloudFront's 60s origin idle timeout, 504-ing the plain POST; the SSE
   * endpoint stays alive via heartbeats and delivers the parsed path in a final
   * `done` frame. Returns an AbortController so the caller can cancel.
   */
  generatePathStream(
    track: LearnCategory,
    currentLevel: CareerLevel,
    targetLevel: CareerLevel,
    goal: string | undefined,
    onDone: (path: GeneratedPathPreview) => void,
    onError: (error: string, code?: string) => void,
  ): AbortController {
    const controller = new AbortController();
    const token = tokenStorage.getAccessToken();

    fetch('/api/career-paths/generate/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ track, currentLevel, targetLevel, goal }),
      signal: controller.signal,
    })
      .then(async (response) => {
        // A failure before the SSE stream starts (401/429/5xx) arrives as a
        // normal JSON error body, not an event frame.
        if (!response.ok) {
          let message = `Request failed (${response.status})`;
          let code: string | undefined;
          try {
            const body = await response.json();
            message = body.message || message;
            code = body.code;
          } catch {
            // non-JSON body — keep the status-based message
          }
          onError(message, code);
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          onError('No response body');
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            // Heartbeat comments (": ping") and blank lines are ignored.
            if (!line.startsWith('data: ')) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done && data.path) {
                onDone(data.path as GeneratedPathPreview);
              } else if (data.error) {
                onError(data.error, data.code);
              }
            } catch {
              // ignore parse errors (partial frames)
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError(err.message || 'Failed to generate path. Please try again.');
        }
      });

    return controller;
  },

  async saveGeneratedPath(
    pathData: GeneratedPathPreview,
    teamId?: string,
    assignUserIds?: string[],
    config?: AxiosRequestConfig,
  ): Promise<{ id: string; name: string; slug: string }> {
    const { data } = await api.post('/career-paths/generate/save', {
      ...pathData,
      teamId,
      assignUserIds,
    }, config);
    return data;
  },
};
