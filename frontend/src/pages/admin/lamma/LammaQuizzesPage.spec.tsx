import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { QuizRow } from '@/types/lamma';
import { clearCache } from '@/lib/request-cache';

const list = vi.fn();
vi.mock('@/services/lamma/quiz.service', () => ({
  lammaQuizService: { list: (...a: unknown[]) => list(...a) },
}));

import LammaQuizzesPage from './LammaQuizzesPage';

const row = (patch: Partial<QuizRow> = {}): QuizRow => ({
  id: 'quiz-1',
  title: 'عواصم العالم',
  format: 'MULTIPLE_CHOICE',
  status: 'FEATURED',
  lang: 'ar-EG',
  difficulty: 'MEDIUM',
  tags: [],
  itemCount: 40,
  plays: 12,
  coverMediaId: null,
  publishedVersion: 3,
  draftVersion: 3,
  updatedAt: '2026-12-15T10:00:00Z',
  createdAt: '2026-12-01T10:00:00Z',
  author: { id: 'u', name: 'لمّة', username: 'lamma' },
  source: 'catalog',
  catalogSlug: 'capitals-1',
  isPremium: true,
  ...patch,
});

const renderPage = (premiumOnly: boolean) =>
  render(
    <MemoryRouter>
      <LammaQuizzesPage premiumOnly={premiumOnly} />
    </MemoryRouter>,
  );

describe('LammaQuizzesPage', () => {
  beforeEach(() => {
    clearCache();
    list.mockReset();
  });

  it('as the premium page, lists premium packs only, with no premium filter to undo it', async () => {
    list.mockResolvedValue({ items: [row()], total: 1, page: 0, pageSize: 30 });
    renderPage(true);
    expect(screen.getByRole('heading', { name: 'Premium Packs' })).toBeTruthy();
    await screen.findByText('عواصم العالم');
    expect(list.mock.calls[0][0]).toMatchObject({ premium: true });
    expect(screen.queryByLabelText('Premium')).toBeNull();
    expect(screen.queryByText('New pack')).toBeNull();
  });

  it('as the premium page, says how a pack becomes premium while there is none', async () => {
    list.mockResolvedValue({ items: [], total: 0, page: 0, pageSize: 30 });
    renderPage(true);
    await screen.findByText(/No pack is premium yet/);
  });

  it('as the quiz list, asks for every quiz and keeps the premium filter', async () => {
    list.mockResolvedValue({ items: [row({ isPremium: false })], total: 1, page: 0, pageSize: 30 });
    renderPage(false);
    await waitFor(() => expect(list).toHaveBeenCalled());
    expect(list.mock.calls[0][0].premium).toBeUndefined();
    expect(screen.getByRole('heading', { name: 'Quizzes' })).toBeTruthy();
    expect(screen.getByLabelText('Premium')).toBeTruthy();
  });
});
