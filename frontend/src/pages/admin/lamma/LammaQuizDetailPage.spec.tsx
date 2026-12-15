import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { QuizDetail } from '@/types/lamma';
import { clearCache } from '@/lib/request-cache';

const detail = vi.fn();
const setPremium = vi.fn();
vi.mock('@/services/lamma/quiz.service', () => ({
  lammaQuizService: {
    detail: (...a: unknown[]) => detail(...a),
    setPremium: (...a: unknown[]) => setPremium(...a),
  },
}));
vi.mock('@/services/lamma/lamma.service', () => ({ lammaService: {} }));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import LammaQuizDetailPage from './LammaQuizDetailPage';
import { toast } from '@/lib/toast';

const quiz = (patch: Partial<QuizDetail> = {}): QuizDetail =>
  ({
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
    draftVersion: 4,
    updatedAt: '2026-12-15T10:00:00Z',
    createdAt: '2026-12-01T10:00:00Z',
    author: { id: 'u', name: 'لمّة', username: 'lamma' },
    source: 'catalog',
    catalogSlug: 'capitals-1',
    isPremium: false,
    description: null,
    categoryId: null,
    subcategoryId: null,
    reviewNotes: null,
    ratingSum: 0,
    ratingCount: 0,
    featuredAt: null,
    removedAt: null,
    isAiGenerated: false,
    defaultModeId: null,
    picks: [],
    openReports: 0,
    versions: [],
    doc: null,
    readOnly: true,
    ...patch,
  }) as QuizDetail;

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/admin/lamma/quizzes/quiz-1']}>
      <Routes>
        <Route path="/admin/lamma/quizzes/:id" element={<LammaQuizDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('LammaQuizDetailPage: premium', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearCache();
  });

  it('marks a pack premium after a confirmation, a catalogue quiz included', async () => {
    detail.mockResolvedValueOnce(quiz()).mockResolvedValue(quiz({ isPremium: true }));
    setPremium.mockResolvedValue({ id: 'quiz-1', isPremium: true });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Make premium/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/the host’s plan opens it for everyone/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Make premium' }));
    await waitFor(() => expect(setPremium).toHaveBeenCalledWith('quiz-1', true));
    expect(toast.success).toHaveBeenCalledWith('The pack is premium');
    // Read again, the page shows the mark and offers the way back.
    expect(await screen.findByRole('button', { name: /Open to everyone/ })).toBeInTheDocument();
    expect(screen.getByText('Premium', { selector: 'span' })).toBeInTheDocument();
  });

  it('opens a premium pack to everyone again', async () => {
    detail.mockResolvedValue(quiz({ isPremium: true }));
    setPremium.mockResolvedValue({ id: 'quiz-1', isPremium: false });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Open to everyone/ }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Open to everyone' }));
    await waitFor(() => expect(setPremium).toHaveBeenCalledWith('quiz-1', false));
  });
});
