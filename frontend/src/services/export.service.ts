import type { AxiosRequestConfig } from 'axios';
import api from './api';
import type { ExportFormat, ExportResult } from '@/types';

export const exportService = {
  exportDesign: (sessionId: string, format: ExportFormat, config?: AxiosRequestConfig) =>
    api
      .post<ExportResult>(`/designs/${sessionId}/export`, { format }, config)
      .then((r) => r.data),

  exportPdf: (sessionId: string) =>
    api
      .get<{ html: string; filename: string }>(`/designs/${sessionId}/pdf`)
      .then((r) => r.data),
};
