import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ContentStats } from '@/types/lamma';
import { clearCache } from '@/lib/request-cache';

const contentStats = vi.fn();
vi.mock('@/services/lamma/lamma.service', () => ({
  lammaService: { contentStats: (...a: unknown[]) => contentStats(...a) },
}));
// Recharts measures its container, which jsdom has none of.
vi.mock('@/components/admin/lamma/stats/CategoryChart', () => ({
  CategoryChart: ({ onSelect }: { onSelect: (id: string | null) => void }) => (
    <button type="button" onClick={() => onSelect('sports')}>
      Sports bar
    </button>
  ),
}));

import LammaContentStatsPage from './LammaContentStatsPage';

const levels = (easy: number, medium: number, hard: number) => ({ EASY: easy, MEDIUM: medium, HARD: hard });

const stats: ContentStats = {
  catalog: {
    quizzes: 3,
    topics: 1,
    questions: 1170,
    levels: levels(400, 400, 370),
    topicBanks: { quizzes: 1, questions: 1136 },
    fixedQuizzes: { quizzes: 2, questions: 34 },
    pictures: 10,
    edited: 2,
    removed: 1,
    byLanguage: [{ lang: 'ar-EG', quizzes: 3, questions: 1170 }],
    byFormat: [
      { format: 'MULTIPLE_CHOICE', quizzes: 2, questions: 1146 },
      { format: 'CLASSIC', quizzes: 1, questions: 24 },
    ],
    byAnswerType: [
      { kind: 'mcq', questions: 1146 },
      { kind: 'typed', questions: 24 },
    ],
    byCategory: [
      {
        id: 'geo',
        slug: 'geography',
        nameAr: 'جغرافيا',
        nameEn: 'Geography',
        quizzes: 2,
        topics: 1,
        questions: 1146,
        levels: levels(390, 390, 366),
        subcategories: [
          {
            id: 'capitals',
            slug: 'capitals',
            nameAr: 'عواصم',
            nameEn: 'Capitals',
            quizzes: 2,
            topics: 1,
            questions: 1146,
            levels: levels(390, 390, 366),
          },
        ],
      },
      {
        id: 'sports',
        slug: 'sports',
        nameAr: 'رياضة',
        nameEn: 'Sports',
        quizzes: 1,
        topics: 0,
        questions: 24,
        levels: levels(10, 10, 4),
        subcategories: [],
      },
    ],
    byQuiz: [
      {
        id: 'q-capitals',
        title: 'عواصم العالم',
        slug: 'topic-world-capitals',
        lang: 'ar-EG',
        format: 'MULTIPLE_CHOICE',
        status: 'FEATURED',
        topic: true,
        drawCount: 10,
        categoryId: 'geo',
        subcategoryId: 'capitals',
        questions: 1136,
        levels: levels(380, 390, 366),
        pictures: 0,
        edited: 2,
        removed: 1,
        plays: 40,
      },
      {
        id: 'q-cup',
        title: 'كأس العالم',
        slug: 'world-cup',
        lang: 'ar-EG',
        format: 'CLASSIC',
        status: 'FEATURED',
        topic: false,
        drawCount: null,
        categoryId: 'sports',
        subcategoryId: null,
        questions: 24,
        levels: levels(10, 10, 4),
        pictures: 0,
        edited: 0,
        removed: 0,
        plays: 3,
      },
      {
        id: 'q-flags',
        title: 'أعلام',
        slug: 'world-flags',
        lang: 'ar-EG',
        format: 'MULTIPLE_CHOICE',
        status: 'FEATURED',
        topic: false,
        drawCount: null,
        categoryId: 'geo',
        subcategoryId: 'capitals',
        questions: 10,
        levels: levels(10, 0, 0),
        pictures: 10,
        edited: 0,
        removed: 0,
        plays: 9,
      },
    ],
  },
  outsideCatalog: {
    quizzes: 5,
    questions: 48,
    aiMade: { quizzes: 1, questions: 8 },
    bySource: [
      { source: 'house', quizzes: 1, questions: 10 },
      { source: 'ai', quizzes: 0, questions: 0 },
      { source: 'players', quizzes: 4, questions: 38 },
    ],
    byStatus: [{ status: 'LAB', quizzes: 5, questions: 48 }],
  },
};

const renderAt = (path = '/admin/lamma/statistics') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LammaContentStatsPage />
    </MemoryRouter>,
  );

const quizTable = () => screen.getByRole('heading', { name: 'Topics and quizzes' }).closest('[data-slot="card"]') as HTMLElement;

describe('LammaContentStatsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearCache();
    Element.prototype.scrollIntoView = vi.fn();
    contentStats.mockResolvedValue(stats);
  });

  it('shows the totals and how the catalogue divides', async () => {
    renderAt();
    expect(await screen.findByText('Questions in the catalogue')).toBeInTheDocument();
    expect(screen.getByText('in 3 quizzes')).toBeInTheDocument();
    expect(screen.getByText('1,136 questions · 97%')).toBeInTheDocument();
    expect(screen.getByText('2 rewritten · 1 removed')).toBeInTheDocument();
    expect(screen.getByText('Egyptian Arabic')).toBeInTheDocument();
    expect(screen.getByText('Typed answer')).toBeInTheDocument();
    expect(screen.getByText('Made by players')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Easy 400 \(34%\), Medium 400 \(34%\), Hard 370 \(32%\)/ })).toBeInTheDocument();
  });

  it('opens a category on its subcategories', async () => {
    renderAt();
    const geography = await screen.findByRole('button', { name: /Geography/ });
    expect(screen.queryByText('Capitals')).not.toBeInTheDocument();
    fireEvent.click(geography);
    expect(screen.getByText('Capitals')).toBeInTheDocument();
  });

  it('lists every catalogue quiz, filtered and linked to its questions', async () => {
    renderAt('/admin/lamma/statistics?kind=quizzes');
    await screen.findByText('Questions in the catalogue');
    const table = within(quizTable());
    expect(table.getByText('2 of 3 catalogue quizzes · 34 questions')).toBeInTheDocument();
    expect(table.queryByText('عواصم العالم')).not.toBeInTheDocument();
    expect(table.getByRole('link', { name: '24' })).toHaveAttribute('href', '/admin/lamma/questions?quizId=q-cup');

    fireEvent.click(table.getByRole('button', { name: 'All' }));
    expect(table.getByText('3 of 3 catalogue quizzes · 1,170 questions')).toBeInTheDocument();
    expect(table.getByText('Topic · 10 a round')).toBeInTheDocument();
    expect(table.getByRole('link', { name: '2 · 1' })).toHaveAttribute(
      'href',
      '/admin/lamma/questions?quizId=q-capitals&state=edited',
    );
  });

  it('filters the quizzes to a category picked on the chart', async () => {
    renderAt();
    fireEvent.click(await screen.findByRole('button', { name: 'Sports bar' }));
    expect(within(quizTable()).getByText('1 of 3 catalogue quizzes · 24 questions')).toBeInTheDocument();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('shows the last answer at once when the page is opened again, while it refreshes', async () => {
    const first = renderAt();
    expect(await screen.findByText('in 3 quizzes')).toBeInTheDocument();
    first.unmount();
    let answer: (s: ContentStats) => void = () => undefined;
    contentStats.mockReturnValue(new Promise<ContentStats>((resolve) => (answer = resolve)));
    renderAt();
    expect(screen.getByText('in 3 quizzes')).toBeInTheDocument();
    answer({ ...stats, catalog: { ...stats.catalog, quizzes: 4 } });
    expect(await screen.findByText('in 4 quizzes')).toBeInTheDocument();
  });

  it('says so when Lamma does not answer', async () => {
    contentStats.mockRejectedValue(new Error('down'));
    renderAt();
    expect(await screen.findByText(/Lamma did not answer/)).toBeInTheDocument();
  });
});
