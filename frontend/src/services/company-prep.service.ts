import api from './api';

export interface CompanyPrepProfile {
  id: string;
  companyName: string;
  companyUrl?: string | null;
  jobDescription?: string | null;
  industry?: string | null;
  prepPlan?: Record<string, unknown> | null;
  focusAreas: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

export const companyPrepService = {
  async create(data: {
    companyName: string;
    companyUrl?: string;
    jobDescription?: string;
    industry?: string;
  }): Promise<CompanyPrepProfile> {
    const { data: result } = await api.post<CompanyPrepProfile>('/company-prep', data);
    return result;
  },

  async list(): Promise<CompanyPrepProfile[]> {
    const { data } = await api.get<CompanyPrepProfile[]>('/company-prep');
    return data;
  },

  async get(id: string): Promise<CompanyPrepProfile> {
    const { data } = await api.get<CompanyPrepProfile>(`/company-prep/${id}`);
    return data;
  },

  async generatePlan(id: string): Promise<CompanyPrepProfile> {
    const { data } = await api.post<CompanyPrepProfile>(`/company-prep/${id}/generate`);
    return data;
  },

  async archive(id: string): Promise<void> {
    await api.delete(`/company-prep/${id}`);
  },
};
