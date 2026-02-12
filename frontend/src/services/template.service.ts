import api from './api';
import type { Template } from '@/types';

export const templateService = {
  getAll: (category?: string) =>
    api.get<Template[]>('/templates', { params: { category } }).then((r) => r.data),

  getFeatured: () =>
    api.get<Template[]>('/templates/featured').then((r) => r.data),

  getById: (id: string) =>
    api.get<Template>(`/templates/${id}`).then((r) => r.data),

  useTemplate: (id: string) =>
    api
      .post<{ name: string; designJson: any }>(`/templates/${id}/use`)
      .then((r) => r.data),
};
