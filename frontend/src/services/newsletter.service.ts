import api from './api';

export const newsletterService = {
  async subscribe(email: string, source?: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/newsletter/subscribe', {
      email,
      ...(source && { source }),
    });
    return data;
  },
};
