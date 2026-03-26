import axios from 'axios';
import api from './api';

// Plain axios instance for public candidate-facing endpoints (no auth interceptors)
const publicApi = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } });

export interface InterviewBlueprint {
  id: string;
  teamId: string;
  title: string;
  industry: string;
  role: string;
  level: string;
  focusAreas: string[];
  phases: unknown;
  scoringCriteria: unknown;
  redFlags: unknown;
  isActive: boolean;
  createdAt: string;
  _count?: { screenings: number };
}

export interface CandidateScreening {
  id: string;
  blueprintId: string;
  teamId: string;
  candidateName: string;
  candidateEmail: string;
  cvUrl?: string | null;
  cvAnalysis?: Record<string, unknown> | null;
  cvFitScore?: number | null;
  interviewToken: string;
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
  async createBlueprint(teamId: string, data: { title: string; industry: string; role: string; level: string }): Promise<InterviewBlueprint> {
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

  async listCandidates(teamId: string, status?: string): Promise<CandidateScreening[]> {
    const params = new URLSearchParams({ teamId });
    if (status) params.set('status', status);
    const { data } = await api.get<CandidateScreening[]>(`/screening/candidates?${params}`);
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
};
