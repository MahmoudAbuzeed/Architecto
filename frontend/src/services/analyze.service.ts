import api from './api';
import type { AnalysisReportSummary, AnalysisReport } from '@/types';

export const analyzeService = {
  /**
   * Get all analysis reports for the current user.
   */
  async getReports(): Promise<AnalysisReportSummary[]> {
    const { data } = await api.get('/analyze/reports');
    return data;
  },

  /**
   * Get a specific analysis report with full details.
   */
  async getReport(reportId: string): Promise<AnalysisReport> {
    const { data } = await api.get(`/analyze/reports/${reportId}`);
    return data;
  },
};
