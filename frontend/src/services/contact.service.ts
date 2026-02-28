import api from './api';

export interface ContactInquiryPayload {
  name: string;
  email: string;
  company?: string;
  teamSize?: string;
  message: string;
}

export const contactService = {
  async submitInquiry(payload: ContactInquiryPayload): Promise<{ ok: boolean }> {
    const { data } = await api.post('/contact', payload);
    return data;
  },
};
