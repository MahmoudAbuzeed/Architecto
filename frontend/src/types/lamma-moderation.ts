/**
 * Shapes of Lamma's moderation routes (`/api/admin/moderation/*`): warnings,
 * bans and the unseen room watch.
 */
import type { PersonRef } from './lamma-ops';

export interface ModerationPerson extends PersonRef {
  avatarUrl: string | null;
}

export interface UserWarning {
  id: string;
  reason: string;
  roomId: string | null;
  createdAt: string;
  acknowledgedAt: string | null;
  issuedBy: { id: string; name: string } | null;
}

/** A player as the moderators see them, with every warning, newest first. */
export interface ModerationCard extends ModerationPerson {
  email: string | null;
  phone: string | null;
  isGuest: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isBanned: boolean;
  banReason: string | null;
  bannedAt: string | null;
  bannedBy: { id: string; name: string } | null;
  createdAt: string;
  lastSeenAt: string | null;
  warningCount: number;
  warnings: UserWarning[];
}

export interface BannedRow extends ModerationPerson {
  email: string | null;
  banReason: string | null;
  bannedAt: string | null;
  bannedBy: { id: string; name: string } | null;
  warningCount: number;
}

export interface WarnedRow extends ModerationPerson {
  email: string | null;
  isBanned: boolean;
  bannedAt: string | null;
  warningCount: number;
  lastWarnedAt: string;
}

export interface WarnResult {
  warning: { id: string; reason: string; roomId: string | null; createdAt: string };
  warningCount: number;
}

export type MemberRole = 'HOST' | 'PLAYER' | 'SPECTATOR';

export interface RoomPerson {
  userId: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  role: MemberRole;
  connected: boolean;
  joinedAt: string;
}

export interface WatchedRoomState {
  room: {
    id: string;
    code: string | null;
    title: string | null;
    lang: string;
    visibility: 'PRIVATE' | 'PUBLIC';
    status: 'OPEN' | 'IN_MATCH' | 'CLOSED';
    hostUserId: string;
    settings: Record<string, unknown> & { videoEnabled?: boolean; listed?: boolean };
    createdAt: string;
    livekitRoom: string | null;
    currentMatchId: string | null;
  };
  players: RoomPerson[];
  spectators: RoomPerson[];
  teams: Record<string, number>;
  teamInfo: Array<{ team: number; name: string | null; color: string; captainId: string | null }>;
  me?: { role: string };
}

export interface MatchStanding {
  userId: string;
  name: string;
  score: number;
  rank: number;
  team: number | null;
  eliminated: boolean;
  isBot: boolean;
}

/** The part of a match snapshot the watch page reads; the rest is ignored. */
export interface WatchedMatch {
  matchId: string;
  phase: string;
  itemIdx: number;
  itemCount: number;
  kind: string;
  quizId: string | null;
  endsAt: number | null;
  answered?: number;
  item?: { prompt?: unknown } | null;
  standings?: MatchStanding[];
  teams?: Array<{ team: number; score: number; members: string[] }> | null;
}

export interface WatchCallSeat {
  url: string;
  token: string;
  roomName: string;
  identity: string;
}

export interface RoomView {
  room: WatchedRoomState;
  match: WatchedMatch | null;
}

export interface WatchStart extends RoomView {
  /** When the window the report gave closes. */
  until: string;
  /** Null when Lamma has no LiveKit server configured. */
  livekit: WatchCallSeat | null;
}
