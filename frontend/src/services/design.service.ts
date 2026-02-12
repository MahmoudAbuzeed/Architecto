import api from './api';
import type { Design } from '../types';

export const designService = {
  async getDesign(sessionId: string): Promise<Design> {
    const { data } = await api.get(`/designs/${sessionId}`);
    return data;
  },

  async getUserDesigns(): Promise<Design[]> {
    const { data } = await api.get('/designs');
    return data;
  },
};
