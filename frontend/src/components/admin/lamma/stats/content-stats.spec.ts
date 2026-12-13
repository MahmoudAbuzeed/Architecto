import { describe, expect, it } from 'vitest';
import type { CatalogQuizStats, CategoryStats } from '@/types/lamma';
import { answerTypeLabel, filterQuizzes, foldTitle, langLabel, NO_CATEGORY, pct, placeNames } from './content-stats';

const quiz = (patch: Partial<CatalogQuizStats>): CatalogQuizStats => ({
  id: 'q',
  title: 'Quiz',
  slug: 'quiz',
  lang: 'ar-EG',
  format: 'MULTIPLE_CHOICE',
  status: 'FEATURED',
  topic: false,
  drawCount: null,
  categoryId: 'geo',
  subcategoryId: 'capitals',
  questions: 10,
  levels: { EASY: 4, MEDIUM: 3, HARD: 3 },
  pictures: 0,
  edited: 0,
  removed: 0,
  plays: 0,
  ...patch,
});

const rows = [
  quiz({ id: 'a', title: 'عواصم العالم', slug: 'topic-world-capitals', topic: true, questions: 1136, plays: 5 }),
  quiz({ id: 'b', title: 'أعلام', slug: 'world-flags', questions: 10, pictures: 10, plays: 9 }),
  quiz({ id: 'c', title: 'Loose', slug: 'loose', categoryId: null, subcategoryId: null, questions: 20, edited: 2, removed: 1 }),
];

describe('pct', () => {
  it('rounds a share: whole above 10%, one decimal under, a sliver as <0.1%', () => {
    expect(pct(0, 100)).toBe('0%');
    expect(pct(5, 0)).toBe('0%');
    expect(pct(35, 100)).toBe('35%');
    expect(pct(275, 39132)).toBe('0.7%');
    expect(pct(5, 100)).toBe('5%');
    expect(pct(1, 10000)).toBe('<0.1%');
  });
});

describe('labels', () => {
  it('names languages and answer types, and leaves an unknown one as it is', () => {
    expect(langLabel('ar-EG')).toBe('Egyptian Arabic');
    expect(langLabel('fr')).toBe('fr');
    expect(answerTypeLabel('mcq')).toBe('Multiple choice');
    expect(answerTypeLabel('new_kind')).toBe('new_kind');
  });

  it('folds a title as the server searches', () => {
    expect(foldTitle('إعلاَم الكرة')).toBe('اعلام الكره');
  });
});

describe('filterQuizzes', () => {
  const base = { kind: 'all' as const, category: null, q: '', sort: 'questions' as const };

  it('orders by questions, plays, pictures, changes or title', () => {
    expect(filterQuizzes(rows, base).map((r) => r.id)).toEqual(['a', 'c', 'b']);
    expect(filterQuizzes(rows, { ...base, sort: 'plays' }).map((r) => r.id)).toEqual(['b', 'a', 'c']);
    expect(filterQuizzes(rows, { ...base, sort: 'pictures' })[0].id).toBe('b');
    expect(filterQuizzes(rows, { ...base, sort: 'changes' })[0].id).toBe('c');
    // Arabic collation: Arabic titles before Latin ones.
    expect(filterQuizzes(rows, { ...base, sort: 'title' }).map((r) => r.id)).toEqual(['b', 'a', 'c']);
  });

  it('keeps topics or the other quizzes, a category or none, and a title or slug', () => {
    expect(filterQuizzes(rows, { ...base, kind: 'topics' }).map((r) => r.id)).toEqual(['a']);
    expect(filterQuizzes(rows, { ...base, kind: 'quizzes' }).map((r) => r.id)).toEqual(['c', 'b']);
    expect(filterQuizzes(rows, { ...base, category: NO_CATEGORY }).map((r) => r.id)).toEqual(['c']);
    expect(filterQuizzes(rows, { ...base, category: 'geo' }).map((r) => r.id)).toEqual(['a', 'b']);
    expect(filterQuizzes(rows, { ...base, q: 'اعلام' }).map((r) => r.id)).toEqual(['b']);
    expect(filterQuizzes(rows, { ...base, q: 'capitals' }).map((r) => r.id)).toEqual(['a']);
  });
});

describe('placeNames', () => {
  it('names a quiz by its category and subcategory, falling back to the category, then to none', () => {
    const categories = [
      {
        id: 'geo',
        nameEn: 'Geography',
        subcategories: [{ id: 'capitals', nameEn: 'Capitals' }],
      },
    ] as CategoryStats[];
    const place = placeNames(categories);
    expect(place({ categoryId: 'geo', subcategoryId: 'capitals' })).toBe('Geography › Capitals');
    expect(place({ categoryId: 'geo', subcategoryId: null })).toBe('Geography');
    expect(place({ categoryId: null, subcategoryId: null })).toBe('No category');
  });
});
