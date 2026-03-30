import axios from 'axios';
import api from './api';

// Plain axios instance for public candidate-facing endpoints (no auth interceptors)
const publicApi = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } });

export interface PipelineConfig {
  id: string;
  blueprintId: string;
  cvScoreThreshold: number;
  quizScoreThreshold: number;
  interviewScoreThreshold: number;
  autoInvite: boolean;
  autoScore: boolean;
  autoRejectBelowCv: boolean;
  autoRejectBelowInterview: boolean;
  reminderEnabled: boolean;
}

export interface CompanyStandards {
  id: string;
  teamId: string;
  companyName?: string | null;
  companyDescription?: string | null;
  cultureValues: string[];
  techStack: string[];
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  experienceRange?: string | null;
  educationPreference?: string | null;
  workStyle?: string | null;
  aiGenerated: boolean;
}

export interface ScreeningBatch {
  id: string;
  teamId: string;
  blueprintId: string;
  title: string;
  status: string;
  deadline?: string | null;
  evaluatedAt?: string | null;
  createdAt: string;
  blueprint?: { title: string; role: string; industry: string };
  _count?: { candidates: number };
  candidates?: CandidateScreening[];
}

export interface InterviewBlueprint {
  id: string;
  teamId: string;
  title: string;
  industry: string;
  role: string;
  level: string;
  screeningMode: 'QUIZ' | 'CHAT' | 'QUIZ_THEN_CHAT';
  focusAreas: string[];
  phases: unknown;
  chatSystemPrompt?: string | null;
  scoringCriteria: unknown;
  redFlags: unknown;
  isActive: boolean;
  createdAt: string;
  _count?: { screenings: number };
  pipelineConfig?: PipelineConfig | null;
}

export interface PaginatedCandidates {
  data: CandidateScreening[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CandidateScreening {
  id: string;
  blueprintId: string;
  teamId: string;
  batchId?: string | null;
  candidateName: string;
  candidateEmail: string;
  cvUrl?: string | null;
  cvAnalysis?: Record<string, unknown> | null;
  cvFitScore?: number | null;
  interviewToken: string;
  interviewData?: Record<string, unknown> | null;
  status: string;
  overallScore?: number | null;
  report?: Record<string, unknown> | null;
  recommendation?: string | null;
  teamDecision?: string | null;
  teamNotes?: string | null;
  invitedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  blueprint?: { title: string; role: string; industry: string };
}

export const screeningService = {
  // Blueprints
  async createBlueprint(teamId: string, data: { title: string; industry: string; role: string; level: string; screeningMode?: string }): Promise<InterviewBlueprint> {
    const { data: result } = await api.post<InterviewBlueprint>(`/screening/blueprints?teamId=${teamId}`, data);
    return result;
  },

  async listBlueprints(teamId: string): Promise<InterviewBlueprint[]> {
    const { data } = await api.get<InterviewBlueprint[]>(`/screening/blueprints?teamId=${teamId}`);
    return data;
  },

  async getBlueprint(teamId: string, id: string): Promise<InterviewBlueprint & { screenings: CandidateScreening[] }> {
    const { data } = await api.get<InterviewBlueprint & { screenings: CandidateScreening[] }>(`/screening/blueprints/${id}?teamId=${teamId}`);
    return data;
  },

  // Candidates
  async addCandidate(teamId: string, data: { candidateName: string; candidateEmail: string; blueprintId: string; cvUrl?: string }): Promise<CandidateScreening> {
    const { data: result } = await api.post<CandidateScreening>(`/screening/candidates?teamId=${teamId}`, data);
    return result;
  },

  async listCandidates(teamId: string, status?: string, page = 1, limit = 20): Promise<PaginatedCandidates> {
    const params = new URLSearchParams({ teamId, page: String(page), limit: String(limit) });
    if (status) params.set('status', status);
    const { data } = await api.get<PaginatedCandidates>(`/screening/candidates?${params}`);
    return data;
  },

  async getCandidate(teamId: string, id: string): Promise<CandidateScreening> {
    const { data } = await api.get<CandidateScreening>(`/screening/candidates/${id}?teamId=${teamId}`);
    return data;
  },

  async inviteCandidate(teamId: string, id: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/invite?teamId=${teamId}`);
    return data;
  },

  async scoreCandidate(teamId: string, id: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/score?teamId=${teamId}`);
    return data;
  },

  async promoteCandidate(teamId: string, id: string, notes?: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/promote?teamId=${teamId}`, { notes });
    return data;
  },

  async rejectCandidate(teamId: string, id: string, notes?: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/reject?teamId=${teamId}`, { notes });
    return data;
  },

  // Pipeline Config
  async getConfig(teamId: string, blueprintId: string): Promise<PipelineConfig | null> {
    const { data } = await api.get<PipelineConfig | null>(`/screening/blueprints/${blueprintId}/config?teamId=${teamId}`);
    return data;
  },

  async updateConfig(teamId: string, blueprintId: string, config: Partial<PipelineConfig>): Promise<PipelineConfig> {
    const { data } = await api.post<PipelineConfig>(`/screening/blueprints/${blueprintId}/config?teamId=${teamId}`, config);
    return data;
  },

  // Company Standards
  async getStandards(teamId: string): Promise<CompanyStandards | null> {
    const { data } = await api.get<CompanyStandards | null>(`/screening/standards?teamId=${teamId}`);
    return data;
  },

  async updateStandards(teamId: string, standards: Partial<CompanyStandards>): Promise<CompanyStandards> {
    const { data } = await api.post<CompanyStandards>(`/screening/standards?teamId=${teamId}`, standards);
    return data;
  },

  async generateStandards(teamId: string, input: { companyName: string; industry: string; companySize?: string; companyDescription?: string; keyValues?: string[]; primaryTech?: string[] }): Promise<CompanyStandards> {
    const { data } = await api.post<CompanyStandards>(`/screening/standards/generate?teamId=${teamId}`, input);
    return data;
  },

  // Batches
  async createBatch(teamId: string, data: { title: string; blueprintId: string; deadline?: string }): Promise<ScreeningBatch> {
    const { data: result } = await api.post<ScreeningBatch>(`/screening/batches?teamId=${teamId}`, data);
    return result;
  },

  async listBatches(teamId: string): Promise<ScreeningBatch[]> {
    const { data } = await api.get<ScreeningBatch[]>(`/screening/batches?teamId=${teamId}`);
    return data;
  },

  async getBatch(teamId: string, batchId: string): Promise<ScreeningBatch> {
    const { data } = await api.get<ScreeningBatch>(`/screening/batches/${batchId}?teamId=${teamId}`);
    return data;
  },

  async addBatchCandidates(teamId: string, batchId: string, candidates: Array<{ candidateName: string; candidateEmail: string; cvUrl?: string }>): Promise<CandidateScreening[]> {
    const { data } = await api.post<CandidateScreening[]>(`/screening/batches/${batchId}/candidates?teamId=${teamId}`, { candidates });
    return data;
  },

  async startBatch(teamId: string, batchId: string): Promise<ScreeningBatch> {
    const { data } = await api.post<ScreeningBatch>(`/screening/batches/${batchId}/start?teamId=${teamId}`);
    return data;
  },

  async evaluateBatch(teamId: string, batchId: string): Promise<ScreeningBatch> {
    const { data } = await api.post<ScreeningBatch>(`/screening/batches/${batchId}/evaluate?teamId=${teamId}`);
    return data;
  },

  // Public (candidate-facing) — uses publicApi to avoid auth interceptor redirects
  async getInterview(token: string) {
    const { data } = await publicApi.get(`/screening/interview/${token}`);
    return data;
  },

  async startInterview(token: string) {
    const { data } = await publicApi.post(`/screening/interview/${token}/start`);
    return data;
  },

  async completeInterview(token: string, interviewData: object) {
    const { data } = await publicApi.post(`/screening/interview/${token}/complete`, { interviewData });
    return data;
  },

  // Live Chat Screening (SSE streaming)
  async streamChatMessage(token: string, message: string, onChunk: (text: string) => void): Promise<void> {
    const apiUrl = import.meta.env.VITE_API_URL || '/api';
    const response = await fetch(`${apiUrl}/screening/interview/${token}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    if (!response.ok || !response.body) throw new Error('Chat stream failed');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const event = JSON.parse(line.slice(6));
          if (event.type === 'chunk' && event.text) {
            onChunk(event.text);
          }
        } catch { /* ignore parse errors */ }
      }
    }
  },

  async completeChatInterview(token: string) {
    const { data } = await publicApi.post(`/screening/interview/${token}/chat/complete`);
    return data;
  },
};
