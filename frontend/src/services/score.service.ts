import api from './api';
import type { DesignScore } from '@/types';

export const scoreService = {
  scoreDesign: (sessionId: string) =>
    api.post<DesignScore>(`/designs/${sessionId}/score`).then((r) => r.data),

  getScores: (sessionId: string) =>
    api.get<DesignScore[]>(`/designs/${sessionId}/scores`).then((r) => r.data),
};
