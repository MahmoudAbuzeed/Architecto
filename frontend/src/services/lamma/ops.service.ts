import lamma from './client';
import type { Page, PageParams } from '@/types/lamma';
import type {
  AdminBadge,
  AdminComment,
  AdminMission,
  AdminSubscription,
  BroadcastLang,
  BroadcastRecord,
  BroadcastResult,
  CapabilityMatrix,
  CuratorApplication,
  CurationAssignments,
  DailyRange,
  LiveRoom,
  PaymentEvent,
} from '@/types/lamma-ops';

type Params = Record<string, string | number | boolean | undefined | null>;

const clean = (params: Params = {}): Params =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );

const get = <T>(url: string, params?: Params, signal?: AbortSignal) =>
  lamma.get<T>(url, { params: clean(params), signal }).then((r) => r.data);
const id = encodeURIComponent;

/** Lamma's admin tools beyond quizzes. */
export const lammaOpsService = {
  // ─── Comments ─────────────────────────────────────────────────────────
  comments: (
    params: { quizId?: string; userId?: string; q?: string; deleted?: boolean } & PageParams,
    signal?: AbortSignal,
  ) =>
    get<Page<AdminComment>>(
      '/admin/comments',
      { ...params, deleted: params.deleted ? 'true' : undefined },
      signal,
    ),
  deleteComment: (commentId: string) =>
    lamma.delete(`/admin/comments/${id(commentId)}`).then((r) => r.data),

  // ─── Curators and editors ─────────────────────────────────────────────
  assignments: (signal?: AbortSignal) =>
    get<CurationAssignments>('/admin/curation/assignments', undefined, signal),
  applications: (params: PageParams, signal?: AbortSignal) =>
    get<Page<CuratorApplication>>('/admin/curation/applications', { ...params }, signal),
  assignCurator: (userId: string, subcategoryId: string) =>
    lamma.post('/admin/curation/curators', { userId, subcategoryId }).then((r) => r.data),
  removeCurator: (subcategoryId: string) =>
    lamma.delete(`/admin/curation/curators/${id(subcategoryId)}`).then((r) => r.data),
  assignEditor: (userId: string, categoryId: string) =>
    lamma.post('/admin/curation/editors', { userId, categoryId }).then((r) => r.data),
  removeEditor: (userId: string, categoryId: string) =>
    lamma.delete(`/admin/curation/editors/${id(userId)}/${id(categoryId)}`).then((r) => r.data),

  // ─── The daily quiz ───────────────────────────────────────────────────
  daily: (params: { from?: string; to?: string }, signal?: AbortSignal) =>
    get<DailyRange>('/admin/daily', params, signal),
  setDaily: (date: string, lang: string, quizId: string) =>
    lamma.put(`/admin/daily/${date}/${id(lang)}`, { quizId }).then((r) => r.data),
  clearDaily: (date: string, lang: string) =>
    lamma.delete<{ cleared: boolean }>(`/admin/daily/${date}/${id(lang)}`).then((r) => r.data),

  // ─── Badges and missions ──────────────────────────────────────────────
  badges: (signal?: AbortSignal) => get<AdminBadge[]>('/admin/badges', undefined, signal),
  setBadge: (slug: string, isActive: boolean) =>
    lamma.patch(`/admin/badges/${id(slug)}`, { isActive }).then((r) => r.data),
  missions: (params: { date?: string; lang?: string }, signal?: AbortSignal) =>
    get<{ date: string; items: AdminMission[] }>('/admin/missions', params, signal),

  // ─── Plans and billing ────────────────────────────────────────────────
  capabilities: (signal?: AbortSignal) =>
    get<CapabilityMatrix>('/admin/billing/capabilities', undefined, signal),
  setCapability: (planSlug: string, key: string, enabled: boolean) =>
    lamma
      .put(`/admin/billing/capabilities/${id(planSlug)}/${id(key)}`, { enabled })
      .then((r) => r.data),
  subscriptions: (
    params: { status?: string; provider?: string; planSlug?: string } & PageParams,
    signal?: AbortSignal,
  ) => get<Page<AdminSubscription>>('/admin/billing/subscriptions', params, signal),
  paymentEvents: (params: { userId?: string } & PageParams, signal?: AbortSignal) =>
    get<Page<PaymentEvent>>('/admin/billing/events', params, signal),
  monetization: (days: number, signal?: AbortSignal) =>
    get<Record<string, unknown>>('/admin/analytics/monetization', { days }, signal),

  // ─── Live rooms ───────────────────────────────────────────────────────
  rooms: (params: { status?: string } & PageParams, signal?: AbortSignal) =>
    get<Page<LiveRoom>>('/admin/rooms', params, signal),
  closeRoom: (roomId: string, reason: string) =>
    lamma.post(`/admin/rooms/${id(roomId)}/close`, { reason }).then((r) => r.data),

  // ─── Push ─────────────────────────────────────────────────────────────
  broadcast: (body: { title: string; body: string; lang: BroadcastLang; dryRun?: boolean }) =>
    lamma.post<BroadcastResult>('/admin/push/broadcast', body).then((r) => r.data),
  broadcasts: (params: PageParams, signal?: AbortSignal) =>
    get<Page<BroadcastRecord>>('/admin/push/broadcasts', { ...params }, signal),
};
