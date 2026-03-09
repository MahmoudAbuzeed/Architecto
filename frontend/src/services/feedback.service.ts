import api from './api';

export const feedbackService = {
  async submitFeedback(type: string, message: string, page?: string): Promise<{ ok: boolean }> {
    const { data } = await api.post('/contact/feedback', { type, message, page });
    return data;
  },
};
