import api from './api';
import type { PublishedDesign } from '@/types';

export const galleryService = {
  browse: (params: {
    category?: string;
    sort?: string;
    page?: number;
    limit?: number;
    search?: string;
  }) =>
    api
      .get<{ designs: PublishedDesign[]; total: number }>('/gallery', { params })
      .then((r) => r.data),

  getBySlug: (slug: string) =>
    api.get<PublishedDesign>(`/gallery/${slug}`).then((r) => r.data),

  publish: (data: {
    sessionId: string;
    title: string;
    description: string;
    category: string;
    tags?: string[];
  }) =>
    api.post<PublishedDesign>('/gallery/publish', data).then((r) => r.data),

  fork: (slug: string) =>
    api.post<{ sessionId: string }>(`/gallery/${slug}/fork`).then((r) => r.data),

  like: (slug: string) => api.post(`/gallery/${slug}/like`),

  unlike: (slug: string) => api.delete(`/gallery/${slug}/like`),

  isLiked: (slug: string) =>
    api.get<{ liked: boolean }>(`/gallery/${slug}/liked`).then((r) => r.data),
};
