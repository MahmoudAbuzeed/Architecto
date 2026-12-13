import type {
  CatalogQuizStats,
  CategoryStats,
  LevelCounts,
  OutsideSource,
  QuestionLevel,
} from '@/types/lamma';

export const LEVELS: readonly QuestionLevel[] = ['EASY', 'MEDIUM', 'HARD'];

export const LEVEL_LABEL: Record<QuestionLevel, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

/**
 * The levels are ordered, so they share one hue, light to dark: the harder the
 * level, the further it stands from the surface (darker on light, lighter on
 * dark). Both ramps pass the ordinal checks (monotone lightness, visible
 * steps, the faintest step at 2:1 or more against the card). Set on the page
 * root; the marks read them as `var(--level-…)`.
 */
export const LEVEL_COLOR_VARS = [
  '[--level-easy:#84b9f3] [--level-medium:#2370cd] [--level-hard:#0e3d7e] [--share-bar:#2370cd]',
  'dark:[--level-easy:#1757ac] dark:[--level-medium:#338ced] dark:[--level-hard:#9dc8f7] dark:[--share-bar:#338ced]',
].join(' ');

export const LEVEL_FILL: Record<QuestionLevel, string> = {
  EASY: 'var(--level-easy)',
  MEDIUM: 'var(--level-medium)',
  HARD: 'var(--level-hard)',
};

export const levelTotal = (levels: LevelCounts) => levels.EASY + levels.MEDIUM + levels.HARD;

const LANG_LABEL: Record<string, string> = {
  'ar-EG': 'Egyptian Arabic',
  ar: 'Modern Standard Arabic',
  en: 'English',
};

export const langLabel = (lang: string) => LANG_LABEL[lang] ?? lang;

const ANSWER_TYPE_LABEL: Record<string, string> = {
  mcq: 'Multiple choice',
  typed: 'Typed answer',
  true_false: 'True or false',
  tap_region: 'Tap on a map or picture',
  point_map: 'Point on a map',
  drag_order: 'Put in order',
  drag_bucket: 'Sort into groups',
  slider: 'Pick a number',
  handwriting: 'Handwriting',
  voice: 'Spoken answer',
  emoji: 'Emoji',
  other: 'Other',
};

export const answerTypeLabel = (kind: string) => ANSWER_TYPE_LABEL[kind] ?? kind;

const SOURCE_LABEL: Record<OutsideSource, string> = {
  house: 'Made by admins («لمّة»)',
  ai: 'AI packs',
  players: 'Made by players',
};

export const sourceLabel = (source: OutsideSource) => SOURCE_LABEL[source] ?? source;

/** [n] as a share of [total]: whole percents, one decimal under 10%, and «<0.1%» for a sliver. */
export function pct(n: number, total: number): string {
  if (!total || !n) return '0%';
  const p = (n / total) * 100;
  if (p < 0.1) return '<0.1%';
  if (p < 10) return `${p.toFixed(1).replace(/\.0$/, '')}%`;
  return `${Math.round(p)}%`;
}

export const fmt = (n: number) => n.toLocaleString('en-US');

/** «1 quiz», «12 quizzes». */
export const quizzesOf = (n: number) => `${fmt(n)} ${n === 1 ? 'quiz' : 'quizzes'}`;

/** Lower case, without tashkil or tatweel, every alef as «ا», «ى» as «ي» and «ة» as «ه» (as the server searches). */
export function foldTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export const QUIZ_KINDS = ['all', 'topics', 'quizzes'] as const;
export type QuizKind = (typeof QUIZ_KINDS)[number];

export const QUIZ_SORTS = ['questions', 'title', 'plays', 'pictures', 'changes'] as const;
export type QuizSort = (typeof QUIZ_SORTS)[number];

/** The category filter's value for the quizzes filed under no category. */
export const NO_CATEGORY = 'none';

export interface QuizFilter {
  kind: QuizKind;
  /** A category id, `NO_CATEGORY`, or null for every one. */
  category: string | null;
  q: string;
  sort: QuizSort;
}

const BY: Record<QuizSort, (a: CatalogQuizStats, b: CatalogQuizStats) => number> = {
  questions: (a, b) => b.questions - a.questions,
  title: (a, b) => a.title.localeCompare(b.title, 'ar'),
  plays: (a, b) => b.plays - a.plays,
  pictures: (a, b) => b.pictures - a.pictures,
  changes: (a, b) => b.edited + b.removed - (a.edited + a.removed),
};

/** The catalogue quizzes the table shows, in its order (ties by title). */
export function filterQuizzes(rows: CatalogQuizStats[], filter: QuizFilter): CatalogQuizStats[] {
  const term = foldTitle(filter.q);
  return rows
    .filter((r) => filter.kind === 'all' || r.topic === (filter.kind === 'topics'))
    .filter(
      (r) =>
        !filter.category ||
        (filter.category === NO_CATEGORY ? r.categoryId === null : r.categoryId === filter.category),
    )
    .filter((r) => !term || foldTitle(r.title).includes(term) || r.slug.includes(term))
    .sort((a, b) => BY[filter.sort](a, b) || a.title.localeCompare(b.title, 'ar'));
}

/** «Geography › Capitals» for each quiz's place in the taxonomy, by category and subcategory id. */
export function placeNames(categories: CategoryStats[]) {
  const names = new Map<string, string>();
  for (const c of categories)
    for (const s of c.subcategories) if (s.id) names.set(`${c.id}/${s.id}`, `${c.nameEn} › ${s.nameEn}`);
  const categoryName = new Map(categories.map((c) => [c.id, c.nameEn]));
  return (quiz: Pick<CatalogQuizStats, 'categoryId' | 'subcategoryId'>) =>
    names.get(`${quiz.categoryId}/${quiz.subcategoryId}`) ??
    categoryName.get(quiz.categoryId) ??
    'No category';
}
