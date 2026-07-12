import type { AxiosRequestConfig } from 'axios';
import api from './api';
import type { Template } from '@/types';

export interface GeneratedTemplatePreview {
  name: string;
  description: string;
  category: string;
  difficulty: string;
  tags: string[];
  designJson: Record<string, unknown>;
}

export const templateService = {
  getAll: (category?: string) =>
    api.get<Template[]>('/templates', { params: { category } }).then((r) => r.data),

  getFeatured: () =>
    api.get<Template[]>('/templates/featured').then((r) => r.data),

  getById: (id: string) =>
    api.get<Template>(`/templates/${id}`).then((r) => r.data),

  useTemplate: (id: string) =>
    api
      .post<{ name: string; designJson: Record<string, unknown> }>(`/templates/${id}/use`)
      .then((r) => r.data),

  generateTemplate: (description: string, config?: AxiosRequestConfig) =>
    api
      .post<GeneratedTemplatePreview>('/templates/generate', { description }, config)
      .then((r) => r.data),

  saveGenerated: (templateData: GeneratedTemplatePreview, config?: AxiosRequestConfig) =>
    api
      .post<Template>('/templates/generate/save', templateData, config)
      .then((r) => r.data),
};
