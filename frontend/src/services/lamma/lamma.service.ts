import lamma from './client';
import type {
  AiPack,
  AiUsage,
  AnalyticsSummary,
  AuditRow,
  ContentStats,
  LammaFlag,
  LammaMe,
  LammaStats,
  LammaUser,
  LammaUserDetail,
  Page,
  QuizStatus,
  Report,
  ReportAction,
  ReportStatus,
  ReviewDetail,
  ReviewQueueItem,
  UserPatch,
} from '@/types/lamma';

type Params = Record<string, string | number | boolean | undefined | null>;

/** Drops unset values so the server never sees `?status=`. */
function clean(params: Params = {}): Params {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );
}

const get = <T>(url: string, params?: Params, signal?: AbortSignal) =>
  lamma.get<T>(url, { params: clean(params), signal }).then((r) => r.data);
const post = <T>(url: string, body?: unknown) => lamma.post<T>(url, body).then((r) => r.data);
const put = <T>(url: string, body?: unknown) => lamma.put<T>(url, body).then((r) => r.data);
const patch = <T>(url: string, body?: unknown) => lamma.patch<T>(url, body).then((r) => r.data);
const del = <T>(url: string, body?: unknown) =>
  lamma.delete<T>(url, { data: body }).then((r) => r.data);

const id = encodeURIComponent;

export const lammaService = {
  me: (signal?: AbortSignal) => get<LammaMe>('/admin/me', undefined, signal),

  // ─── Overview ─────────────────────────────────────────────────────────
  stats: (signal?: AbortSignal) => get<LammaStats>('/admin/stats', undefined, signal),
  summary: (days: number, signal?: AbortSignal) =>
    get<AnalyticsSummary>('/admin/analytics/summary', { days }, signal),
  aiUsage: (signal?: AbortSignal) => get<AiUsage>('/admin/ai-usage', undefined, signal),
  /** Questions in the catalogue by category, topic, level, language, format and answer type; and the rest. */
  contentStats: (signal?: AbortSignal) => get<ContentStats>('/admin/content/stats', undefined, signal),

  // ─── Users ────────────────────────────────────────────────────────────
  users: (params: { search?: string; cursor?: string }, signal?: AbortSignal) =>
    get<Page<LammaUser>>('/admin/users', params, signal),
  user: (userId: string, signal?: AbortSignal) =>
    get<LammaUserDetail>(`/admin/users/${id(userId)}`, undefined, signal),
  updateUser: (userId: string, body: UserPatch) => patch(`/admin/users/${id(userId)}`, body),
  grantDays: (userId: string, days: number, reason: string) =>
    post(`/admin/billing/users/${id(userId)}/grant-days`, { days, reason }),
  setPaymentsPreview: (userId: string, enabled: boolean) =>
    put(`/admin/billing/users/${id(userId)}/preview`, { enabled }),
  revokeSessions: (userId: string) => post(`/admin/users/${id(userId)}/revoke-sessions`),
  deleteUser: (userId: string, reason: string) => del(`/admin/users/${id(userId)}`, { reason }),

  // ─── Flags ────────────────────────────────────────────────────────────
  flags: (signal?: AbortSignal) => get<LammaFlag[]>('/admin/feature-flags', undefined, signal),
  setFlag: (key: string, enabled: boolean) =>
    put<LammaFlag>(`/admin/feature-flags/${id(key)}`, { enabled }),

  // ─── Review queue and quiz status ─────────────────────────────────────
  reviewQueue: (cursor?: string, signal?: AbortSignal) =>
    get<Page<ReviewQueueItem>>('/admin/review-queue', { cursor }, signal),
  reviewItem: (quizId: string, signal?: AbortSignal) =>
    get<ReviewDetail>(`/admin/review-queue/${id(quizId)}`, undefined, signal),
  setQuizStatus: (
    quizId: string,
    status: Extract<QuizStatus, 'LAB' | 'PRIVATE' | 'UNLISTED' | 'REMOVED'>,
    reason?: string,
  ) => post(`/admin/curation/quizzes/${id(quizId)}/status`, { status, ...(reason && { reason }) }),

  // ─── Reports ──────────────────────────────────────────────────────────
  reports: (params: { status: ReportStatus; cursor?: string }, signal?: AbortSignal) =>
    get<Page<Report>>('/admin/curation/reports', params, signal),
  resolveReport: (reportId: string, action: ReportAction, note?: string) =>
    post(`/admin/curation/reports/${id(reportId)}/resolve`, { action, ...(note && { note }) }),

  // ─── AI packs ─────────────────────────────────────────────────────────
  aiPacks: (params: { status?: string; cursor?: string }, signal?: AbortSignal) =>
    get<Page<AiPack>>('/admin/ai-packs', params, signal),
  retractPack: (packId: string) => post(`/admin/ai-packs/${id(packId)}/retract`),

  // ─── Audit ────────────────────────────────────────────────────────────
  audit: (
    params: { action?: string; userId?: string; cursor?: string },
    signal?: AbortSignal,
  ) => get<Page<AuditRow>>('/admin/audit', params, signal),
  auditActions: (signal?: AbortSignal) => get<string[]>('/admin/audit/actions', undefined, signal),

  // ─── Media ────────────────────────────────────────────────────────────
  media: (assetId: string) =>
    get<{
      id: string;
      kind: string;
      status: string;
      urls?: { original?: string; variants?: Record<string, string> };
    }>(`/admin/media/${id(assetId)}`),
};

export type LammaService = typeof lammaService;
