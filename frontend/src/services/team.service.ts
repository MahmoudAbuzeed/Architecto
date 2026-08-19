import type { AxiosRequestConfig } from 'axios';
import api from './api';
import type {
  Team,
  TeamSession,
  DesignComment,
  ArchitectureDecision,
  DecisionStatus,
  ReviewStatus,
  TeamRole,
  TeamActivityLog,
  TeamSettings,
  TeamAnalytics,
  MemberLearningDetails,
} from '../types';

export const teamService = {
  // ─── Teams ─────────────────────────────────────────────────────────

  async createTeam(name: string, description?: string): Promise<Team> {
    const { data } = await api.post('/teams', { name, description });
    return data;
  },

  async getMyTeams(config?: AxiosRequestConfig): Promise<Team[]> {
    const { data } = await api.get('/teams', config);
    return data;
  },

  async getTeam(teamId: string): Promise<Team> {
    const { data } = await api.get(`/teams/${teamId}`);
    return data;
  },

  async deleteTeam(teamId: string): Promise<void> {
    await api.delete(`/teams/${teamId}`);
  },

  // ─── Invites ───────────────────────────────────────────────────────

  async getInviteLink(teamId: string): Promise<{ inviteCode: string; slug: string }> {
    const { data } = await api.get(`/teams/${teamId}/invite`);
    return data;
  },

  async joinByInvite(inviteCode: string): Promise<{ teamId: string; teamName: string }> {
    const { data } = await api.post(`/teams/join/${inviteCode}`);
    return data;
  },

  async syncEnterpriseCredits(teamId: string): Promise<{ allocated: number; total: number; creditsPerSeat: number }> {
    const { data } = await api.post(`/teams/${teamId}/sync-credits`);
    return data;
  },

  async removeMember(teamId: string, userId: string): Promise<void> {
    await api.delete(`/teams/${teamId}/members/${userId}`);
  },

  // ─── Shared Sessions ──────────────────────────────────────────────

  async shareSession(teamId: string, sessionId: string, config?: AxiosRequestConfig): Promise<void> {
    await api.post(`/teams/${teamId}/sessions`, { sessionId }, config);
  },

  async getTeamSessions(teamId: string): Promise<TeamSession[]> {
    const { data } = await api.get(`/teams/${teamId}/sessions`);
    return data;
  },

  // ─── Comments ──────────────────────────────────────────────────────

  async addComment(sessionId: string, content: string, parentId?: string): Promise<DesignComment> {
    const body: Record<string, string> = { content };
    if (parentId) body.parentId = parentId;
    const { data } = await api.post(`/teams/sessions/${sessionId}/comments`, body);
    return data;
  },

  async getComments(sessionId: string): Promise<DesignComment[]> {
    const { data } = await api.get(`/teams/sessions/${sessionId}/comments`);
    return data;
  },

  async deleteComment(commentId: string): Promise<void> {
    await api.delete(`/teams/comments/${commentId}`);
  },

  // ─── Architecture Decisions ────────────────────────────────────────

  async createDecision(
    teamId: string,
    data: {
      title: string;
      context: string;
      decision: string;
      alternatives: string[];
      consequences: string[];
      sessionId?: string;
    },
  ): Promise<ArchitectureDecision> {
    const { data: result } = await api.post(`/teams/${teamId}/decisions`, data);
    return result;
  },

  async createDecisionFromSession(teamId: string, sessionId: string): Promise<ArchitectureDecision> {
    const { data } = await api.post(`/teams/${teamId}/decisions/from-session`, { sessionId });
    return data;
  },

  async getDecisions(teamId: string): Promise<ArchitectureDecision[]> {
    const { data } = await api.get(`/teams/${teamId}/decisions`);
    return data;
  },

  async updateDecisionStatus(
    decisionId: string,
    status: DecisionStatus,
  ): Promise<ArchitectureDecision> {
    const { data } = await api.patch(`/teams/decisions/${decisionId}/status`, { status });
    return data;
  },

  async updateDecision(
    decisionId: string,
    data: {
      title?: string;
      context?: string;
      decision?: string;
      alternatives?: string[];
      consequences?: string[];
      sessionId?: string | null;
    },
  ): Promise<ArchitectureDecision> {
    const { data: result } = await api.patch(`/teams/decisions/${decisionId}`, data);
    return result;
  },

  // ─── Review Workflow ───────────────────────────────────────────────

  async requestReview(teamId: string, sessionId: string): Promise<void> {
    await api.post(`/teams/${teamId}/sessions/${sessionId}/request-review`);
  },

  async updateReviewStatus(teamId: string, sessionId: string, status: ReviewStatus): Promise<void> {
    await api.patch(`/teams/${teamId}/sessions/${sessionId}/review-status`, { status });
  },

  // ─── Role Management ──────────────────────────────────────────────

  async updateMemberRole(teamId: string, targetUserId: string, role: TeamRole): Promise<void> {
    await api.patch(`/teams/${teamId}/members/${targetUserId}/role`, { role });
  },

  async leaveTeam(teamId: string): Promise<void> {
    await api.post(`/teams/${teamId}/leave`);
  },

  // ─── Team Settings ─────────────────────────────────────────────────

  async getTeamSettings(teamId: string): Promise<TeamSettings> {
    const { data } = await api.get(`/teams/${teamId}/settings`);
    return data;
  },

  async updateTeamSettings(teamId: string, settings: TeamSettings): Promise<void> {
    await api.patch(`/teams/${teamId}/settings`, { settings });
  },

  // ─── Activity Feed ─────────────────────────────────────────────────

  async getActivityFeed(teamId: string): Promise<TeamActivityLog[]> {
    const { data } = await api.get(`/teams/${teamId}/activity`);
    return data;
  },

  // ─── Analytics ──────────────────────────────────────────────────────

  async getTeamAnalytics(teamId: string): Promise<TeamAnalytics> {
    const { data } = await api.get(`/teams/${teamId}/analytics`);
    return data;
  },

  async getMemberLearning(teamId: string, userId: string): Promise<MemberLearningDetails> {
    const { data } = await api.get(`/teams/${teamId}/members/${userId}/learning`);
    return data;
  },
};
