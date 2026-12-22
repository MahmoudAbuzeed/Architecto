import lamma from './client';
import type {
  Category,
  Page,
  PickType,
  QuizDetail,
  QuizDoc,
  QuizDraft,
  QuizFormat,
  QuizMeta,
  QuizRow,
  QuizSource,
  QuizStatus,
} from '@/types/lamma';

const id = encodeURIComponent;

export interface QuizListQuery {
  status?: QuizStatus[];
  format?: QuizFormat[];
  lang?: string;
  categoryId?: string;
  source?: QuizSource;
  authorId?: string;
  /** `true`: only premium packs; `false`: only the others. */
  premium?: boolean;
  q?: string;
  sort?: 'new' | 'updated' | 'plays';
  /** From 0. */
  page?: number;
  /** Rows a page: 30 when absent, at most 200. */
  pageSize?: number;
}

export type PublishStatus = Extract<
  QuizStatus,
  'LAB' | 'CURATOR_PICK' | 'EDITOR_PICK' | 'FEATURED' | 'UNLISTED' | 'PRIVATE'
>;

export interface NewQuiz extends QuizMeta {
  title: string;
  format: QuizFormat;
  lang: string;
  doc?: QuizDoc;
}

/** `GET /maps`: one row per map asset. */
export interface MapSummary {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  name: string;
  isBundled: boolean;
}

/** `GET /maps/:ref`: the regions (keyed by the SVG element id) and a link to the SVG. */
export interface MapAsset extends MapSummary {
  svgKey: string;
  /** Null when the server has no media storage; the app bundles the SVG itself. */
  svgUrl: string | null;
  regions: Record<string, { nameAr: string; nameEn: string; centroid?: [number, number] }>;
}

export type UploadKind = 'IMAGE' | 'AUDIO' | 'VIDEO';

/** `POST /media/presign`: the asset id and where to PUT the file. */
export interface PresignedUpload {
  assetId: string;
  uploadUrl: string;
  method: string;
  headers: Record<string, string>;
  expiresInSec: number;
}

export interface MediaView {
  id: string;
  kind: UploadKind | 'SVG_MAP';
  status: 'PENDING' | 'PROCESSING' | 'READY' | 'REJECTED' | 'FAILED';
  mime?: string;
  bytes?: number;
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  attribution?: string | null;
  error?: string | null;
  urls?: { original?: string; variants?: Record<string, string> };
}

/** One candidate row from a paste or CSV import. */
export interface ParsedItem {
  prompt: string;
  answer: string;
  aliases: string[];
  hint?: string;
  options?: string[];
  correctIndex?: number;
}

export interface AliasSuggestions {
  ai: boolean;
  items: Array<{
    id: string;
    canonical: string;
    suggestions: Array<{ text: string; source: 'rule' | 'ai' }>;
  }>;
}

export interface GridSlot {
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  length: number;
  cells: Array<[number, number]>;
}

export interface GridSlotsResult {
  numbers: Array<{ row: number; col: number; number: number }>;
  slots: GridSlot[];
}

const joined = (v?: string[]) => (v && v.length ? v.join(',') : undefined);

/** Quizzes as admins manage them, and the house packs they make («لمّة»). */
export const lammaQuizService = {
  list: (query: QuizListQuery, signal?: AbortSignal) =>
    lamma
      .get<Page<QuizRow>>('/admin/quizzes', {
        params: { ...query, status: joined(query.status), format: joined(query.format) },
        signal,
      })
      .then((r) => r.data),
  detail: (quizId: string, signal?: AbortSignal) =>
    lamma.get<QuizDetail>(`/admin/quizzes/${id(quizId)}`, { signal }).then((r) => r.data),

  create: (body: NewQuiz) => lamma.post<QuizDraft>('/admin/quizzes', body).then((r) => r.data),
  draft: (quizId: string, signal?: AbortSignal) =>
    lamma.get<QuizDraft>(`/admin/quizzes/${id(quizId)}/draft`, { signal }).then((r) => r.data),
  saveDraft: (quizId: string, body: QuizMeta & { doc?: QuizDoc }) =>
    lamma
      .put<QuizDraft>(`/admin/quizzes/${id(quizId)}/draft`, body, { suppressErrorToast: true })
      .then((r) => r.data),
  publish: (quizId: string, status: PublishStatus) =>
    lamma
      .post<{ id: string; status: QuizStatus; publishedVersion: number }>(
        `/admin/quizzes/${id(quizId)}/publish`,
        { status },
      )
      .then((r) => r.data),
  version: (quizId: string, n: number) =>
    lamma
      .get<{ version: number; doc: QuizDoc; publishedAt: string | null }>(
        `/admin/quizzes/${id(quizId)}/versions/${n}`,
      )
      .then((r) => r.data),
  restore: (quizId: string, n: number) =>
    lamma
      .post<QuizDraft>(`/admin/quizzes/${id(quizId)}/versions/${n}/restore`)
      .then((r) => r.data),
  addPick: (quizId: string, type: PickType) =>
    lamma.post(`/admin/quizzes/${id(quizId)}/picks`, { type }).then((r) => r.data),
  removePick: (quizId: string, type: PickType) =>
    lamma.delete(`/admin/quizzes/${id(quizId)}/picks/${type}`).then((r) => r.data),
  /** Premium: listed for everyone, played with a plan that holds premium packs. */
  setPremium: (quizId: string, premium: boolean) =>
    lamma
      .put<{ id: string; isPremium: boolean }>(`/admin/quizzes/${id(quizId)}/premium`, { premium })
      .then((r) => r.data),

  // ─── Studio helpers, run as the house user ───────────────────────────
  parseImport: (body: { text: string; kind?: 'paste' | 'csv' }) =>
    lamma
      .post<{ items: ParsedItem[]; suggestedFormat: QuizFormat }>(
        '/admin/studio/imports/parse',
        body,
      )
      .then((r) => r.data),
  /** Candidate rows → a whole CLASSIC or MULTIPLE_CHOICE document (ids i1, i2…). */
  importDocument: (body: { items: ParsedItem[]; format?: QuizFormat }) =>
    lamma.post<QuizDoc>('/admin/studio/imports/document', body).then((r) => r.data),
  aliases: (body: {
    lang?: string;
    items: Array<{ id?: string; canonical: string; aliases?: string[] }>;
    useAi?: boolean;
  }) => lamma.post<AliasSuggestions>('/admin/studio/aliases', body).then((r) => r.data),
  gridSlots: (body: {
    rows: number;
    cols: number;
    cells: Array<{ row: number; col: number; block?: boolean }>;
  }) => lamma.post<GridSlotsResult>('/admin/studio/grid/slots', body).then((r) => r.data),
  /** AI clues for grid answers; 503 while the AI is off. */
  gridClues: (body: {
    lang?: string;
    theme?: string;
    words: Array<{ id: string; answer: string; direction?: 'across' | 'down' }>;
  }) =>
    lamma
      .post<{ clues: Array<{ id: string; clue: string }> }>('/admin/studio/grid/clues', body)
      .then((r) => r.data),

  // ─── Media, owned by the quiz author ─────────────────────────────────
  /** `quizId`: the file belongs to that quiz's author («لمّة» when absent). */
  presign: (body: {
    kind: UploadKind;
    mime: string;
    bytes: number;
    attribution?: string;
    quizId?: string;
  }) =>
    lamma.post<PresignedUpload>('/admin/media/presign', body).then((r) => r.data),
  /** Starts processing; the optional window trims audio (ms). */
  completeUpload: (assetId: string, body: { startMs?: number; endMs?: number } = {}) =>
    lamma.post<MediaView>(`/admin/media/${id(assetId)}/complete`, body).then((r) => r.data),
  mediaStatus: (assetId: string) =>
    lamma.get<MediaView>(`/admin/media/${id(assetId)}`).then((r) => r.data),

  // ─── Reference data ──────────────────────────────────────────────────
  categories: (signal?: AbortSignal) =>
    lamma.get<Category[]>('/categories', { signal }).then((r) => r.data),
  maps: (signal?: AbortSignal) => lamma.get<MapSummary[]>('/maps', { signal }).then((r) => r.data),
  map: (ref: string) => lamma.get<MapAsset>(`/maps/${id(ref)}`).then((r) => r.data),
};
