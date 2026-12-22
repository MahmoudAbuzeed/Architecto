/**
 * Shapes of Lamma's admin API (lamma-backend, `/api/admin/*`) as the
 * Lamma pages of the admin area use them.
 */

/** One page of an admin list (`?page=` from 0, `?pageSize=`) and how many rows match its filters. */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Which page of an admin list to fetch; the list's own size when `pageSize` is absent. */
export type PageParams = {
  page?: number;
  pageSize?: number;
};

export interface LammaMe {
  id: string;
  name: string;
  email: string;
  username: string | null;
  source: 'architecto' | 'lamma';
  houseUserId: string;
  bridgeEnabled: boolean;
}

export interface LammaStats {
  users: { total: number; guests: number; new24h: number; active7d: number };
  quizzes: { total: number; byStatus: Partial<Record<QuizStatus, number>> };
  activity: { plays24h: number; rooms24h: number; matches24h: number };
  moderation: { openReports: number; reviewQueue: number };
  ai: { available: boolean; recentCalls: number };
  redis: boolean;
}

export interface AnalyticsSummary {
  days: number;
  /** Client events per day and name, newest day first. */
  events: Array<{ day: string; name: string; n: number; users: number }>;
  /** Distinct players with a finished play, per day, newest first. */
  dailyActivePlayers: Array<{ day: string; users: number }>;
}

export interface AiUsage {
  available: boolean;
  calls: number;
  totals: { input: number; output: number; cacheRead: number; cacheWrite: number };
  byModel: Record<string, number>;
}

// ─── Users ──────────────────────────────────────────────────────────────

export interface SubscriptionSummary {
  planSlug: string;
  status: string;
  currentPeriodEnd: string | null;
}

export interface LammaUser {
  id: string;
  email: string | null;
  name: string;
  username: string | null;
  country: string | null;
  locale: string;
  isAdmin: boolean;
  /** Has the moderator tools in the app; only an Architecto admin sets it. */
  isSuperAdmin?: boolean;
  isGuest: boolean;
  isBanned: boolean;
  banReason: string | null;
  bannedAt?: string | null;
  warningCount?: number;
  trustLevel: number;
  xp: number;
  coins: number;
  lastLoginAt: string | null;
  createdAt: string;
  signupSource?: string | null;
  kind?: UserKind;
  subscription: SubscriptionSummary | null;
}

export type UserKind = 'player' | 'guest' | 'staff' | 'house';

export interface LammaUserDetail extends LammaUser {
  bio: string | null;
  bannedAt: string | null;
  bannedBy?: { id: string; name: string } | null;
  lastSeenAt: string | null;
  paymentsPreview?: boolean;
  subscription:
    | (SubscriptionSummary & {
        provider: string;
        billingCycle: string | null;
        passUntil: string | null;
      })
    | null;
  _count: {
    quizzes: number;
    plays: number;
    comments: number;
    reports: number;
    hostedRooms: number;
    deviceTokens?: number;
  };
  quizzesByStatus?: Partial<Record<QuizStatus, number>>;
  auditLogs: Array<{
    action: string;
    resource: string | null;
    resourceId: string | null;
    createdAt: string;
    ipAddress: string | null;
  }>;
}

export interface UserPatch {
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  trustLevel?: number;
  isBanned?: boolean;
  banReason?: string;
}

// ─── Flags, audit ───────────────────────────────────────────────────────

export interface LammaFlag {
  key: string;
  label: string | null;
  description: string | null;
  enabled: boolean;
  category: string | null;
}

export interface AuditRow {
  id: string;
  userId: string | null;
  action: string;
  resource: string | null;
  resourceId: string | null;
  metadata: unknown;
  ipAddress: string | null;
  createdAt: string;
  user: { name: string; email: string } | null;
}

// ─── Quizzes ────────────────────────────────────────────────────────────

export const QUIZ_STATUSES = [
  'DRAFT',
  'REVIEW',
  'LAB',
  'CURATOR_PICK',
  'EDITOR_PICK',
  'FEATURED',
  'UNLISTED',
  'REMOVED',
  'PRIVATE',
] as const;
export type QuizStatus = (typeof QUIZ_STATUSES)[number];

export const QUIZ_FORMATS = [
  'CLASSIC',
  'MULTIPLE_CHOICE',
  'CLICKABLE',
  'PICTURE_CLICK',
  'MAP',
  'GRID',
  'ORDER_UP',
  'SORTABLE',
  'SLIDESHOW',
  'PICTURE_BOX',
] as const;
export type QuizFormat = (typeof QUIZ_FORMATS)[number];

export const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD', 'EXPERT'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const LANGS = ['ar-EG', 'ar', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export type PickType = 'CURATOR' | 'EDITOR' | 'FEATURED';

export interface Author {
  id: string;
  name: string;
  username: string | null;
  trustLevel?: number;
}

export interface ReviewNotes {
  verdict?: 'pass' | 'flag';
  reviewedAt?: string;
  duplicateOf?: { id: string; title: string };
  aiError?: string;
  ai?: {
    verdict?: string;
    summary?: string;
    issues?: unknown[];
    suggestedTags?: string[];
    suggestedDifficulty?: string;
  };
  [key: string]: unknown;
}

export interface ReviewQueueItem {
  id: string;
  title: string;
  format: QuizFormat;
  lang: string;
  reviewNotes: ReviewNotes | null;
  publishedVersion: number;
  itemCount: number;
  coverMediaId: string | null;
  updatedAt: string;
  author: Author;
}

export interface ReviewDetail extends ReviewQueueItem {
  description: string | null;
  status: QuizStatus;
  doc: QuizDoc | null;
}

export interface QuizRow {
  id: string;
  title: string;
  format: QuizFormat;
  status: QuizStatus;
  lang: string;
  difficulty: Difficulty | null;
  tags: string[];
  itemCount: number;
  plays: number;
  coverMediaId: string | null;
  publishedVersion: number;
  draftVersion: number;
  updatedAt: string;
  createdAt: string;
  author: Author;
  source: QuizSource;
  catalogSlug: string | null;
  /** Played only with a plan that holds the `premiumPacks` capability; listed for everyone. */
  isPremium: boolean;
}

export type QuizSource = 'house' | 'catalog' | 'community' | 'ai';

export interface QuizDetail extends QuizRow {
  description: string | null;
  categoryId: string | null;
  subcategoryId: string | null;
  reviewNotes: ReviewNotes | null;
  ratingSum: number;
  ratingCount: number;
  featuredAt: string | null;
  removedAt: string | null;
  isAiGenerated: boolean;
  defaultModeId: string | null;
  picks: Array<{ type: PickType; createdAt: string; user: Author | null }>;
  openReports: number;
  versions: Array<{ version: number; publishedAt: string | null; itemCount: number }>;
  doc: QuizDoc | null;
  readOnly: boolean;
}

export interface DraftProblem {
  path?: string;
  message: string;
  [key: string]: unknown;
}

export interface QuizDraft {
  id: string;
  title: string;
  description: string | null;
  format: QuizFormat;
  lang: string;
  status: QuizStatus;
  categoryId: string | null;
  subcategoryId: string | null;
  tags: string[];
  difficulty: Difficulty | null;
  coverMediaId: string | null;
  defaultModeId: string | null;
  draftVersion: number;
  publishedVersion: number;
  doc: QuizDoc;
  problems: Array<DraftProblem | string>;
  partyProblems: string[];
  readOnly: boolean;
  catalogSlug: string | null;
}

export interface QuizMeta {
  title?: string;
  description?: string | null;
  lang?: string;
  categoryId?: string | null;
  subcategoryId?: string | null;
  tags?: string[];
  difficulty?: Difficulty | null;
  coverMediaId?: string | null;
  defaultModeId?: string | null;
}

export interface Subcategory {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  /** In the request locale (English for the admin pages). */
  name?: string;
  order?: number;
}

/** `GET /categories`: categories with their subcategories, in display order. */
export interface Category {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  name?: string;
  icon?: string | null;
  order?: number;
  subcategories?: Subcategory[];
}

// ─── The quiz document (contracts/schemas/quiz-document.schema.json) ────

export type InputKind =
  | 'typed'
  | 'mcq'
  | 'true_false'
  | 'handwriting'
  | 'voice'
  | 'tap_region'
  | 'drag_order'
  | 'drag_bucket'
  | 'slider'
  | 'point_map'
  | 'emoji';

export type PromptKind = 'text' | 'image' | 'audio' | 'tts' | 'emoji' | 'video';

export interface MediaRef {
  id: string;
  assetId: string;
  kind: 'image' | 'audio' | 'video';
  alt?: string;
  startMs?: number;
  endMs?: number;
}

export interface DocOption {
  id: string;
  text?: string;
  mediaId?: string;
}

export interface RegionShape {
  type: 'rect' | 'polygon' | 'circle';
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  r?: number;
  points?: Array<[number, number]>;
}

export interface DocRegion {
  id: string;
  svgId?: string;
  shape?: RegionShape;
  label?: string;
}

export interface DocPrompt {
  kind: PromptKind;
  text?: string;
  mediaId?: string;
  ttsVoice?: string;
  durationMs?: number;
}

export interface DocInput {
  kind: InputKind;
  options?: DocOption[];
  correctOptionId?: string;
  correct?: boolean;
  range?: { min: number; max: number; step?: number; unit?: string };
  correctValue?: number;
  correctPoint?: { lat: number; lng: number };
  tolerance?: { abs?: number; pct?: number; km?: number };
  emojiOptions?: string[];
  correctEmoji?: string;
}

export interface DocAnswer {
  canonical: string;
  aliases?: string[];
  display?: string;
}

export interface DocItem {
  id: string;
  prompt: DocPrompt;
  input: DocInput;
  answer?: DocAnswer;
  hint?: string;
  explanation?: string;
  difficulty?: Difficulty;
  extra?: boolean;
  group?: string;
  columns?: Record<string, string>;
  poolOptionId?: string;
  regionId?: string;
  orderIndex?: number;
  bucketId?: string;
  /** GRID: the cells this answer fills, in order, as [row, col]. */
  gridCells?: Array<[number, number]>;
  mediaId?: string;
}

export interface GridCell {
  row: number;
  col: number;
  block?: boolean;
  number?: number;
  answer?: string;
}

export interface GridClue {
  number: number;
  text: string;
  itemId: string;
}

export interface DocSettings {
  timeLimitSec?: number;
  defaultInput: InputKind;
  allowedInputs: InputKind[];
  showHints?: boolean;
  shuffleItems?: boolean;
  shuffleOptions?: boolean;
  typedMatching?: {
    fuzzy?: boolean;
    stripArticle?: boolean;
    unifyHamza?: boolean;
    foldTaaMarbuta?: boolean;
    foldAlefMaqsura?: boolean;
  };
  layout?: 'list' | 'paged';
}

export interface QuizDoc {
  version: 1;
  format: QuizFormat;
  settings: DocSettings;
  columns?: Array<{ key: string; label: string; hidden?: boolean }>;
  media?: MediaRef[];
  items: DocItem[];
  pool?: DocOption[];
  image?: { mediaId: string; width: number; height: number };
  regions?: DocRegion[];
  mapAssetId?: string;
  buckets?: DocOption[];
  grid?: {
    rows: number;
    cols: number;
    cells: GridCell[];
    clues?: { across?: GridClue[]; down?: GridClue[] };
  };
}

// ─── Moderation ─────────────────────────────────────────────────────────

export type ReportTarget = 'QUIZ' | 'COMMENT' | 'USER' | 'ROOM' | 'MODE';
export type ReportStatus = 'OPEN' | 'ACTIONED' | 'DISMISSED';
export type ReportAction = 'dismiss' | 'unlist' | 'remove' | 'warn_user' | 'ban_user' | 'delete_comment';

export interface Report {
  id: string;
  targetType: ReportTarget;
  targetId: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  aiVerdict: unknown;
  createdAt: string;
  reporter?: { id: string; name: string; username: string | null } | null;
}

export interface AiPackItem {
  order: number;
  source: 'CATALOGUE' | 'GENERATED' | 'SHELF';
  played: boolean;
  reaction: string | null;
  quiz: { id: string; title: string; format: string; status: string; isAiGenerated: boolean };
}

export interface AiPack {
  id: string;
  status: 'PENDING' | 'READY' | 'FAILED' | 'EXPIRED';
  generator: 'AI' | 'RULES';
  lang: string;
  title: string;
  theme: { subcategory: { nameEn: string } | null; category: { nameEn: string } | null };
  items: AiPackItem[];
  degradedReason: string | null;
  failReason: string | null;
  usage: { calls: number; inputTokens: number; outputTokens: number } | null;
  user: { id: string; name: string; username: string | null };
  generatedQuiz: { id: string; status: string; reviewNotes: unknown } | null;
  createdAt: string;
}

/** A catalogue question's level filter (EXPERT counts as HARD). */
export type QuestionLevel = 'EASY' | 'MEDIUM' | 'HARD';

/** `GET /admin/questions?state=`: what players get, what admins rewrote, what they took out. */
export type QuestionState = 'all' | 'edited' | 'added' | 'removed';

/** One finding of Lamma's content rules, as `CONTENT_POLICY` and `CONTENT_NEEDS_READING` list them. */
export interface PolicyViolation {
  rule: string;
  code: string;
  /** Where in the question: `prompt.text`, `input.options[2].text`… */
  path: string;
  term?: string;
  message: string;
  /** In a transfer of several questions, the one it is about (its id where it comes from). */
  itemId?: string;
}

/** An admin's change to a catalogue question, kept by Lamma over the catalogue files. */
export interface QuestionEdit {
  removed: boolean;
  reason: string | null;
  /** Content-rule signs an admin read and let stand (`code:term`). */
  policyKept: string[];
  /** The question as the files have it; its pictures named by asset id. */
  original: DocItem;
  editedAt: string;
  editedBy: { id: string; name: string } | null;
  /** Kept but not applied: the files changed since and now ask the same thing elsewhere. */
  setAside: boolean;
  /** Put in this quiz from another pack: the files have no such question, `original` is how it arrived. */
  added?: boolean;
  /** For an added question, the pack and question it was copied or moved from. */
  source?: { quizId: string; itemId: string } | null;
}

/** A question of a catalogue quiz (content/catalog), as `GET /admin/questions` lists it. */
export interface CatalogQuestion {
  quizId: string;
  quizTitle: string;
  slug: string;
  format: QuizFormat;
  /** A question bank (topic): players get rounds drawn from its pool. */
  bank: boolean;
  /** Its place in the published quiz; null once removed. */
  index: number | null;
  item: DocItem;
  /** Every picture the question shows (`id` is the `mediaId` it names). */
  pictures: Array<{ id: string; assetId: string; url: string | null }>;
  edit: QuestionEdit | null;
}

export interface QuestionPage {
  items: CatalogQuestion[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * What `PUT`, `DELETE` and `…/restore` answer: the question now, and the version published (null: none).
 * `question` is null when an added question was removed: it is gone for good.
 */
export interface QuestionChange {
  question: CatalogQuestion | null;
  publishedVersion: number | null;
}

// ─── Questions between packs (`POST /admin/questions/transfer`) ──────────

export type TransferMode = 'copy' | 'move';

/** The formats whose questions stand alone, so they can go to another pack. */
export const TRANSFERABLE_FORMATS: QuizFormat[] = ['CLASSIC', 'MULTIPLE_CHOICE', 'SLIDESHOW', 'PICTURE_BOX'];

/** At most this many questions go in one transfer. */
export const TRANSFER_MAX = 50;

export interface QuestionRef {
  quizId: string;
  itemId: string;
}

export interface TransferRequest {
  toQuizId: string;
  mode: TransferMode;
  questions: QuestionRef[];
  reason?: string;
  /** Doubtful words were read and may stand. */
  keep?: boolean;
}

/** One pack a transfer changed. */
export interface TransferredPack {
  quizId: string;
  title: string;
  catalogSlug: string | null;
  /** The version this change published; null when nothing was published. */
  publishedVersion: number | null;
  /** The change waits in the pack's draft, to be published from its editor. */
  draft: boolean;
}

export interface TransferResult {
  mode: TransferMode;
  to: TransferredPack;
  /** The packs a move took questions out of; empty for a copy. */
  from: TransferredPack[];
  /** Each question, with the id it has where it went. */
  questions: Array<{ from: QuestionRef; itemId: string }>;
}

// ─── Content statistics (`GET /admin/content/stats`) ─────────────────────

export type LevelCounts = Record<QuestionLevel, number>;

export interface ContentCount {
  quizzes: number;
  questions: number;
}

export interface ContentTally extends ContentCount {
  /** Of the quizzes, the question banks («topics»). */
  topics: number;
  levels: LevelCounts;
}

/** One catalogue quiz players can get, counted. */
export interface CatalogQuizStats {
  id: string;
  title: string;
  slug: string;
  lang: string;
  format: QuizFormat;
  status: QuizStatus;
  /** A question bank: players get rounds of `drawCount` drawn from its pool. */
  topic: boolean;
  drawCount: number | null;
  categoryId: string | null;
  subcategoryId: string | null;
  questions: number;
  levels: LevelCounts;
  /** Questions that show a picture. */
  pictures: number;
  /** Questions an admin rewrote. */
  edited: number;
  /** Questions an admin took out (not among `questions`). */
  removed: number;
  plays: number;
}

export interface SubcategoryStats extends ContentTally {
  /** Null for the quizzes of the category filed under no subcategory. */
  id: string | null;
  slug: string;
  nameAr: string;
  nameEn: string;
}

export interface CategoryStats extends ContentTally {
  /** Null for the quizzes filed under no category. */
  id: string | null;
  slug: string;
  nameAr: string;
  nameEn: string;
  subcategories: SubcategoryStats[];
}

export type OutsideSource = 'house' | 'ai' | 'players';

export interface ContentStats {
  /** The launch catalogue as players get it (published versions, admins' changes included). */
  catalog: ContentTally & {
    topicBanks: ContentCount;
    fixedQuizzes: ContentCount;
    pictures: number;
    edited: number;
    removed: number;
    byLanguage: Array<ContentCount & { lang: string }>;
    byFormat: Array<ContentCount & { format: QuizFormat }>;
    byAnswerType: Array<{ kind: string; questions: number }>;
    byCategory: CategoryStats[];
    byQuiz: CatalogQuizStats[];
  };
  /** Published quizzes outside the catalogue: house packs, AI packs, players' quizzes. */
  outsideCatalog: ContentCount & {
    aiMade: ContentCount;
    bySource: Array<ContentCount & { source: OutsideSource }>;
    byStatus: Array<ContentCount & { status: QuizStatus }>;
  };
}
