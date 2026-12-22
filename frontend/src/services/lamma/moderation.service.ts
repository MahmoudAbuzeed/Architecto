import lamma from './client';
import type { Page, PageParams } from '@/types/lamma';
import type { LiveRoom } from '@/types/lamma-ops';
import type {
  BannedRow,
  ModerationCard,
  RoomView,
  WarnResult,
  WarnedRow,
  WatchStart,
} from '@/types/lamma-moderation';

type Params = Record<string, string | number | undefined>;

const clean = (params: Params = {}): Params =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));

const get = <T>(url: string, params?: Params, signal?: AbortSignal) =>
  lamma.get<T>(url, { params: clean(params), signal }).then((r) => r.data);
const post = <T>(url: string, body?: unknown) => lamma.post<T>(url, body).then((r) => r.data);
const id = encodeURIComponent;

/** Warnings, bans and the unseen room watch (`/admin/moderation/*`). */
export const lammaModerationService = {
  banned: (params: { search?: string } & PageParams, signal?: AbortSignal) =>
    get<Page<BannedRow>>('/admin/moderation/banned', params, signal),
  warned: (params: { search?: string } & PageParams, signal?: AbortSignal) =>
    get<Page<WarnedRow>>('/admin/moderation/warned', params, signal),
  card: (userId: string, signal?: AbortSignal) =>
    get<ModerationCard>(`/admin/moderation/users/${id(userId)}`, undefined, signal),
  warn: (userId: string, reason: string, roomId?: string) =>
    post<WarnResult>(`/admin/moderation/users/${id(userId)}/warnings`, { reason, roomId }),
  ban: (userId: string, reason: string, roomId?: string) =>
    post<ModerationCard>(`/admin/moderation/users/${id(userId)}/ban`, { reason, roomId }),
  unban: (userId: string) => post<ModerationCard>(`/admin/moderation/users/${id(userId)}/unban`),

  /** Every room, private and unlisted ones too. */
  rooms: (
    params: { status?: string; visibility?: string; search?: string } & PageParams,
    signal?: AbortSignal,
  ) => get<Page<LiveRoom>>('/admin/moderation/rooms', params, signal),
  /** A reported room as a watcher sees it, without a call seat: what the watch page polls. */
  room: (roomId: string, signal?: AbortSignal) =>
    get<RoomView>(`/admin/moderation/rooms/${id(roomId)}`, undefined, signal),
  /** Starts a watch of a reported room (super admins, audited) and hands out the hidden, listen-only call seat. */
  watch: (roomId: string) => post<WatchStart>(`/admin/moderation/rooms/${id(roomId)}/watch`),
};
