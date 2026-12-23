/** Shapes of Lamma's admin routes beyond quizzes (comments, daily quiz, badges, billing, rooms, push). */

export interface PersonRef {
  id: string;
  name: string;
  username: string | null;
}

export interface AdminComment {
  id: string;
  body: string;
  parentId: string | null;
  createdAt: string;
  deletedAt: string | null;
  user: PersonRef;
  quiz: { id: string; title: string; lang: string };
}

export interface CurationAssignments {
  curators: Array<{
    id: string;
    since: string;
    user: PersonRef;
    subcategory: {
      id: string;
      slug: string;
      nameAr: string;
      nameEn: string;
      category: { id: string; nameAr: string; nameEn: string };
    };
  }>;
  editors: Array<{
    id: string;
    since: string;
    user: PersonRef;
    category: { id: string; slug: string; nameAr: string; nameEn: string };
  }>;
}

export interface CuratorApplication {
  id: string;
  userId: string | null;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  user: { name: string; username: string | null; email: string } | null;
}

export interface DailyDay {
  id: string;
  date: string;
  lang: string;
  quiz: { id: string; title: string; format: string; status: string };
  mode: { id: string; slug: string };
}

export interface DailyRange {
  from: string;
  to: string;
  today: string;
  items: DailyDay[];
}

export interface AdminBadge {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionEn: string;
  icon: string;
  category: string;
  maxLevel: number;
  xpReward: number;
  isActive: boolean;
  earnedBy: number;
}

export interface AdminMission {
  id: string;
  lang: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  rule: unknown;
  rewardXp: number;
  rewardCoins: number;
  started: number;
  completed: number;
}

export interface AdminSubscription {
  id: string;
  planSlug: string;
  status: string;
  provider: string;
  billingCycle: string;
  currentPeriodEnd: string;
  passUntil: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: PersonRef & { email: string };
}

export interface PaymentEvent {
  id: string;
  provider: string;
  eventId: string | null;
  rawType: string | null;
  type: string;
  userId: string | null;
  productId: string | null;
  environment: string | null;
  price: number | null;
  currency: string | null;
  outcome: string;
  payload: unknown;
  createdAt: string;
}

export interface CapabilityMatrix {
  plans: Array<{ slug: string; name: string }>;
  capabilities: Array<{
    key: string;
    label: string;
    labelAr?: string;
    description?: string;
    featureFlagKey?: string;
  }>;
  matrix: Record<string, Record<string, boolean>>;
}

export interface LiveRoom {
  id: string;
  /** Null for a private room: its code would let its reader in. */
  code: string | null;
  title: string | null;
  lang: string;
  visibility: 'PRIVATE' | 'PUBLIC';
  status: 'OPEN' | 'IN_MATCH' | 'CLOSED';
  createdAt: string;
  lastActivityAt: string;
  closedAt: string | null;
  host: PersonRef;
  /** Seats held: a player whose app dropped keeps theirs, so this is not who is in it now. */
  members: number;
  /** Members connected now. A room at 0 is closed by Lamma after 30 minutes like that. */
  connected?: number;
  match: {
    id: string;
    kind: string;
    startedAt: string | null;
    /** Null for a match with no quiz (Aflam). */
    quiz: { id: string; title: string } | null;
    mode?: { id: string; slug: string; name: string } | null;
  } | null;
  /** A private room on the players' home list (moderation routes only). */
  listed?: boolean;
  /** A LiveKit call is open for the room (moderation routes only). */
  callActive?: boolean;
  /**
   * Set while a player's report opens the room to a super admin; `until` is
   * null until somebody has watched it (moderation routes only).
   */
  watch?: { reports: number; until: string | null } | null;
}

export type BroadcastLang = 'all' | 'ar' | 'en';

export interface BroadcastResult {
  recipients: number;
  ready: boolean;
  sent: boolean;
}

export interface BroadcastRecord {
  id: string;
  createdAt: string;
  metadata: { title?: string; body?: string; lang?: string; recipients?: number } | null;
  user: { name: string } | null;
}
