import type { AxiosRequestConfig } from 'axios';
import api from './api';
import type { PublishedDesign } from '@/types';

export interface GalleryComment {
  id: string;
  sessionId: string;
  userId: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  user: { id: string; name: string };
  replies?: GalleryComment[];
}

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
  }, config?: AxiosRequestConfig) =>
    api.post<PublishedDesign>('/gallery/publish', data, config).then((r) => r.data),

  fork: (slug: string) =>
    api.post<{ sessionId: string }>(`/gallery/${slug}/fork`).then((r) => r.data),

  like: (slug: string) => api.post(`/gallery/${slug}/like`),

  unlike: (slug: string) => api.delete(`/gallery/${slug}/like`),

  isLiked: (slug: string) =>
    api.get<{ liked: boolean }>(`/gallery/${slug}/liked`).then((r) => r.data),

  getComments: (slug: string) =>
    api.get<GalleryComment[]>(`/gallery/${slug}/comments`).then((r) => r.data),

  getCommentCount: (slug: string) =>
    api.get<{ count: number }>(`/gallery/${slug}/comments/count`).then((r) => r.data),

  addComment: (slug: string, content: string, parentId?: string) =>
    api.post<GalleryComment>(`/gallery/${slug}/comments`, { content, parentId }).then((r) => r.data),

  deleteComment: (commentId: string) =>
    api.delete(`/gallery/comments/${commentId}`).then((r) => r.data),
};
