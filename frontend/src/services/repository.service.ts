import api from './api';

export interface Repository {
  id: string;
  userId: string;
  name: string;
  fullName: string | null;
  provider: string;
  defaultBranch: string;
  isActive: boolean;
  latestScore: number | null;
  previousScore: number | null;
  lastAnalyzedAt: string | null;
  analysisCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RepositoryDetail extends Repository {
  latestAnalysis: AnalysisSummary | null;
}

export interface AnalysisSummary {
  id: string;
  sessionId?: string;
  projectName?: string;
  overallScore: number | null;
  architecture: number | null;
  scalability: number | null;
  security: number | null;
  reliability: number | null;
  maintainability: number | null;
  devops: number | null;
  performance: number | null;
  createdAt: string;
}

export const repositoryService = {
  getRepositories: () =>
    api.get<Repository[]>('/repositories').then((r) => r.data),

  createRepository: (name: string, provider?: string, fullName?: string) =>
    api.post<Repository>('/repositories', { name, provider, fullName }).then((r) => r.data),

  getRepository: (id: string) =>
    api.get<RepositoryDetail>(`/repositories/${id}`).then((r) => r.data),

  getRepositoryAnalyses: (id: string, limit = 30) =>
    api.get<AnalysisSummary[]>(`/repositories/${id}/analyses`, { params: { limit } }).then((r) => r.data),

  deleteRepository: (id: string) =>
    api.delete(`/repositories/${id}`).then((r) => r.data),
};
