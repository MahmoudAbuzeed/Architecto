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
  autoRejectBelowQuiz: boolean;
  autoRejectBelowInterview: boolean;
  autoNotifyOnPass: boolean;
  reminderEnabled: boolean;
}

export interface CompanyStandards {
  id: string;
  teamId: string;
  companyName?: string | null;
  companyDescription?: string | null;
  logoUrl?: string | null;
  cultureValues: string[];
  experienceRange?: string | null;
  educationPreference?: string | null;
  workStyle?: string | null;
  aiGenerated: boolean;
}

export interface TrackStandards {
  id: string;
  teamId: string;
  key: string;
  label: string;
  description?: string | null;
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  techStack: string[];
  isPreset: boolean;
  createdAt: string;
  updatedAt: string;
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

export type StepType = 'QUIZ' | 'CHAT' | 'CODING' | 'REFACTORING' | 'SYSTEM_DESIGN' | 'DOCUMENT_REVIEW' | 'CUSTOM';

export interface BlueprintStep {
  id: string;
  blueprintId: string;
  order: number;
  name: string;
  type: StepType;
  durationMinutes: number;
  companyRequirements?: string | null;
  aiRefinedRequirements?: string | null;
  aiAppendedContent?: Record<string, unknown> | null;
  generatedContent?: unknown;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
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
  jobDescription?: string | null;
  isActive: boolean;
  createdAt: string;
  trackId?: string | null;
  track?: TrackStandards | null;
  _count?: { screenings: number };
  pipelineConfig?: PipelineConfig | null;
  steps?: BlueprintStep[];
}

export interface PaginatedCandidates {
  data: CandidateScreening[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StepResultEntry {
  stepId: string;
  name?: string;
  type?: StepType;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  score?: number | null;
  submittedAt?: string | null;
  submission?: unknown;
  analysis?: unknown;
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
  currentStep?: string | null;
  currentStepIndex?: number | null;
  stepResults?: StepResultEntry[] | null;
  acceptanceEmailSentAt?: string | null;
  rejectionEmailSentAt?: string | null;
  blueprint?: { title: string; role: string; industry: string };
}

export interface FullReport {
  candidate: CandidateScreening;
  cvAnalysis?: Record<string, unknown> | null;
  cvFitScore?: number | null;
  stepResults?: StepResultEntry[] | null;
  currentStepIndex?: number | null;
  steps: Array<{ id: string; name: string; type: StepType; order: number; durationMinutes: number }>;
  overallScore?: number | null;
  report?: Record<string, unknown> | null;
  recommendation?: string | null;
  acceptanceEmailSentAt?: string | null;
  rejectionEmailSentAt?: string | null;
  invitedAt?: string | null;
  completedAt?: string | null;
}

export const screeningService = {
  // Blueprints
  async createBlueprint(teamId: string, data: { title: string; industry: string; role: string; level: string; screeningMode?: string; trackId?: string; trackKey?: string }): Promise<InterviewBlueprint> {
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

  async generateJobDescription(teamId: string, blueprintId: string): Promise<InterviewBlueprint> {
    const { data } = await api.post<InterviewBlueprint>(`/screening/blueprints/${blueprintId}/job-description/generate?teamId=${teamId}`);
    return data;
  },

  async updateJobDescription(teamId: string, blueprintId: string, jobDescription: string | null): Promise<InterviewBlueprint> {
    const { data } = await api.post<InterviewBlueprint>(`/screening/blueprints/${blueprintId}/job-description?teamId=${teamId}`, { jobDescription });
    return data;
  },

  // Blueprint Steps (Phase 5)
  async listSteps(teamId: string, blueprintId: string): Promise<BlueprintStep[]> {
    const { data } = await api.get<BlueprintStep[]>(`/screening/blueprints/${blueprintId}/steps?teamId=${teamId}`);
    return data;
  },

  async createStep(teamId: string, blueprintId: string, data: { name: string; type: StepType; order: number; durationMinutes?: number; companyRequirements?: string }): Promise<BlueprintStep> {
    const { data: result } = await api.post<BlueprintStep>(`/screening/blueprints/${blueprintId}/steps?teamId=${teamId}`, data);
    return result;
  },

  async updateStep(teamId: string, blueprintId: string, stepId: string, patch: Partial<{ name: string; type: StepType; order: number; durationMinutes: number; companyRequirements: string; isActive: boolean }>): Promise<BlueprintStep> {
    const { data } = await api.post<BlueprintStep>(`/screening/blueprints/${blueprintId}/steps/${stepId}?teamId=${teamId}`, patch);
    return data;
  },

  async deleteStep(teamId: string, blueprintId: string, stepId: string): Promise<{ ok: true }> {
    const { data } = await api.post<{ ok: true }>(`/screening/blueprints/${blueprintId}/steps/${stepId}/delete?teamId=${teamId}`);
    return data;
  },

  async reorderSteps(teamId: string, blueprintId: string, orderedIds: string[]): Promise<BlueprintStep[]> {
    const { data } = await api.post<BlueprintStep[]>(`/screening/blueprints/${blueprintId}/steps/reorder?teamId=${teamId}`, { orderedIds });
    return data;
  },

  async refineStep(teamId: string, blueprintId: string, stepId: string): Promise<BlueprintStep> {
    const { data } = await api.post<BlueprintStep>(`/screening/blueprints/${blueprintId}/steps/${stepId}/refine?teamId=${teamId}`);
    return data;
  },

  async aiEditStep(teamId: string, blueprintId: string, stepId: string, instruction: string): Promise<{ generatedContent: unknown }> {
    const { data } = await api.post<{ generatedContent: unknown }>(`/screening/blueprints/${blueprintId}/steps/${stepId}/ai-edit?teamId=${teamId}`, { instruction });
    return data;
  },

  /**
   * @deprecated Superseded by `streamWizardChat()` in
   * `@/components/screening/wizard/wizardStream` (the universal wizard).
   * This client-side method only powers the legacy in-place "Chat with the
   * servant" tab in StageEditor; new surfaces use the live-patches Sheet.
   */
  streamWizardChat(
    teamId: string,
    blueprintId: string,
    stepId: string,
    messages: { role: 'user' | 'assistant'; content: string }[],
    onChunk: (text: string) => void,
    onDone: (data: { suggestedInstruction: string | null; usage?: { creditsUsed: number; model: string } }) => void,
    onError: (error: string) => void,
  ): AbortController {
    const controller = new AbortController();
    const token = localStorage.getItem('accessToken');

    fetch(`/api/screening/blueprints/${blueprintId}/steps/${stepId}/wizard-chat?teamId=${teamId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          const text = await response.text().catch(() => '');
          onError(text || `Request failed (${response.status})`);
          return;
        }
        const reader = response.body?.getReader();
        if (!reader) return;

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
              const data = JSON.parse(line.slice(6));
              if (typeof data.content === 'string') {
                onChunk(data.content);
              } else if (data.done) {
                onDone({
                  suggestedInstruction: data.suggestedInstruction ?? null,
                  usage: data.usage,
                });
              } else if (data.error) {
                onError(data.error);
              }
            } catch {
              // ignore parse errors on partial frames
            }
          }
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          onError(err?.message ?? 'Wizard stream failed');
        }
      });

    return controller;
  },

  async updateStepContent(teamId: string, blueprintId: string, stepId: string, patch: { generatedContent?: unknown; aiRefinedRequirements?: string; aiAppendedContent?: unknown }): Promise<BlueprintStep> {
    const { data } = await api.post<BlueprintStep>(`/screening/blueprints/${blueprintId}/steps/${stepId}/content?teamId=${teamId}`, patch);
    return data;
  },

  // Candidates
  async addCandidate(teamId: string, data: { candidateName: string; candidateEmail: string; blueprintId: string; cvUrl: string }): Promise<CandidateScreening> {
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

  async getFullReport(teamId: string, id: string): Promise<FullReport> {
    const { data } = await api.get<FullReport>(`/screening/candidates/${id}/full-report?teamId=${teamId}`);
    return data;
  },

  async reanalyzeCv(teamId: string, id: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/cv/reanalyze?teamId=${teamId}`);
    return data;
  },

  async inviteCandidate(teamId: string, id: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/invite?teamId=${teamId}`);
    return data;
  },

  async resendInvite(teamId: string, id: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/resend-invite?teamId=${teamId}`);
    return data;
  },

  async deleteCandidate(teamId: string, id: string): Promise<{ ok: true }> {
    const { data } = await api.delete<{ ok: true }>(`/screening/candidates/${id}?teamId=${teamId}`);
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

  async updateCandidateStatus(
    teamId: string, id: string, status: string, notes?: string,
  ): Promise<CandidateScreening> {
    const { data } = await api.patch<CandidateScreening>(
      `/screening/candidates/${id}/status?teamId=${teamId}`,
      { status, ...(notes ? { notes } : {}) },
    );
    return data;
  },

  // Manual emails (Phase 3)
  async sendAcceptanceEmail(teamId: string, id: string, customMessage?: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/email/acceptance?teamId=${teamId}`, { customMessage });
    return data;
  },

  async sendRejectionEmail(teamId: string, id: string, customMessage?: string): Promise<CandidateScreening> {
    const { data } = await api.post<CandidateScreening>(`/screening/candidates/${id}/email/rejection?teamId=${teamId}`, { customMessage });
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

  // Track Standards
  async listTracks(teamId: string): Promise<TrackStandards[]> {
    const { data } = await api.get<TrackStandards[]>(`/screening/tracks?teamId=${teamId}`);
    return data;
  },

  async createTrack(teamId: string, input: { key: string; label: string; description?: string; mustHaveSkills?: string[]; niceToHaveSkills?: string[]; techStack?: string[] }): Promise<TrackStandards> {
    const { data } = await api.post<TrackStandards>(`/screening/tracks?teamId=${teamId}`, input);
    return data;
  },

  async updateTrack(teamId: string, trackId: string, patch: Partial<Pick<TrackStandards, 'label' | 'description' | 'mustHaveSkills' | 'niceToHaveSkills' | 'techStack'>>): Promise<TrackStandards> {
    const { data } = await api.patch<TrackStandards>(`/screening/tracks/${trackId}?teamId=${teamId}`, patch);
    return data;
  },

  async deleteTrack(teamId: string, trackId: string): Promise<{ ok: true }> {
    const { data } = await api.delete<{ ok: true }>(`/screening/tracks/${trackId}?teamId=${teamId}`);
    return data;
  },

  async seedDefaultTracks(teamId: string): Promise<TrackStandards[]> {
    const { data } = await api.post<TrackStandards[]>(`/screening/tracks/seed-defaults?teamId=${teamId}`);
    return data;
  },

  async generateTrackStandards(teamId: string, input: { trackKey: string; trackLabel: string; trackDescription?: string; primaryTech?: string[] }): Promise<TrackStandards> {
    const { data } = await api.post<TrackStandards>(`/screening/tracks/generate?teamId=${teamId}`, input);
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

  async addBatchCandidates(teamId: string, batchId: string, candidates: Array<{ candidateName: string; candidateEmail: string; cvUrl: string }>): Promise<CandidateScreening[]> {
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

  async submitStep(token: string, stepId: string, submission: unknown) {
    const { data } = await publicApi.post(`/screening/interview/${token}/steps/${stepId}/submit`, { submission });
    return data;
  },

  async runStepCode(token: string, stepId: string, code: string, language?: string): Promise<{
    results: Array<{
      order: number;
      input: string;
      expectedOutput: string;
      actualOutput: string;
      passed: boolean;
      isHidden: boolean;
      runtime: number;
      error?: string;
    }>;
    passed: number;
    total: number;
    runtime: number;
  }> {
    const { data } = await publicApi.post(`/screening/interview/${token}/steps/${stepId}/run-code`, { code, language });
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
