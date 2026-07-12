import api from './api';
import type { AxiosRequestConfig } from 'axios';
import type {
  MockTrackInfo,
  MockInterview,
  MockInterviewStats,
  MockInterviewRole,
  MockInterviewLevel,
  MockInterviewStatus,
  MockInterviewPhaseType,
  CustomRoleValidation,
} from '../types';

export const mockInterviewService = {
  async getTracks(): Promise<MockTrackInfo[]> {
    const { data } = await api.get('/interview/mock/tracks');
    return data;
  },

  async validateCustomRole(title: string, config?: AxiosRequestConfig): Promise<CustomRoleValidation> {
    const { data } = await api.post('/interview/mock/custom-role/validate', {
      title,
    }, config);
    return data;
  },

  async startMockInterview(
    role: MockInterviewRole,
    level: MockInterviewLevel,
    language?: string,
    customRoleTitle?: string,
    customTrack?: {
      label: string;
      category: string;
      description: string;
      phases: { phaseType: MockInterviewPhaseType; durationMinutes: number; weight: number }[];
    },
    config?: AxiosRequestConfig,
  ): Promise<MockInterview> {
    const { data } = await api.post('/interview/mock/start', {
      role,
      level,
      language,
      customRoleTitle,
      customTrack,
    }, config);
    return data;
  },

  async startPhase(
    mockInterviewId: string,
    phaseOrder: number,
  ): Promise<{ sessionId: string; phaseId: string }> {
    const { data } = await api.post(
      `/interview/mock/${mockInterviewId}/phases/${phaseOrder}/start`,
    );
    return data;
  },

  async abandonMockInterview(mockInterviewId: string): Promise<void> {
    await api.post(`/interview/mock/${mockInterviewId}/abandon`);
  },

  async getMockInterviews(filters?: {
    role?: MockInterviewRole;
    level?: MockInterviewLevel;
    status?: MockInterviewStatus;
  }): Promise<MockInterview[]> {
    const { data } = await api.get('/interview/mock/list', {
      params: filters,
    });
    return data;
  },

  async getMockInterviewDetail(
    mockInterviewId: string,
  ): Promise<MockInterview> {
    const { data } = await api.get(
      `/interview/mock/${mockInterviewId}`,
    );
    return data;
  },

  async getMockInterviewStats(): Promise<MockInterviewStats> {
    const { data } = await api.get('/interview/mock/stats');
    return data;
  },
};
