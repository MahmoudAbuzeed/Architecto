import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { CatalogQuestion, QuestionPage } from '@/types/lamma';
import { clearCache } from '@/lib/request-cache';

const search = vi.fn();
const edit = vi.fn();
const remove = vi.fn();
const restore = vi.fn();
vi.mock('@/services/lamma/question.service', () => ({
  lammaQuestionService: {
    search: (...a: unknown[]) => search(...a),
    edit: (...a: unknown[]) => edit(...a),
    remove: (...a: unknown[]) => remove(...a),
    restore: (...a: unknown[]) => restore(...a),
  },
}));
const listQuizzes = vi.fn();
vi.mock('@/services/lamma/quiz.service', () => ({
  lammaQuizService: { list: (...a: unknown[]) => listQuizzes(...a) },
}));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import LammaQuestionsPage from './LammaQuestionsPage';

const question = (patch: Partial<CatalogQuestion> = {}): CatalogQuestion => ({
  quizId: 'quiz-1',
  quizTitle: 'معلومات عامة',
  slug: 'topic-general-knowledge',
  format: 'MULTIPLE_CHOICE',
  bank: true,
  index: 0,
  item: {
    id: 'q1',
    prompt: { kind: 'text', text: 'نيوزيلندا موجودة في أنهي محيط؟' },
    input: {
      kind: 'mcq',
      options: [
        { id: 'q1a', text: 'الأطلسي' },
        { id: 'q1b', text: 'الهادئ' },
      ],
      correctOptionId: 'q1b',
    },
    difficulty: 'EASY',
  },
  pictures: [],
  edit: null,
  ...patch,
});

const page = (items: CatalogQuestion[]): QuestionPage => ({ items, total: items.length, page: 0, pageSize: 30 });

const renderAt = (path = '/admin/lamma/questions') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LammaQuestionsPage />
    </MemoryRouter>,
  );

describe('LammaQuestionsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearCache();
    search.mockResolvedValue(page([question()]));
    listQuizzes.mockResolvedValue({
      items: [{ id: 'quiz-1', title: 'معلومات عامة', status: 'FEATURED', itemCount: 3000 }],
      nextCursor: null,
    });
  });

  it('lists questions with the right choice marked, filtered from the address', async () => {
    renderAt('/admin/lamma/questions?q=محيط&difficulty=EASY&state=edited');
    expect(await screen.findByText('نيوزيلندا موجودة في أنهي محيط؟')).toBeInTheDocument();
    expect(search).toHaveBeenCalledWith(
      { q: 'محيط', quizId: undefined, difficulty: 'EASY', state: 'edited', page: undefined },
      expect.any(AbortSignal),
    );
    expect(screen.getByText('الهادئ').closest('li')?.className).toContain('emerald');
    expect(screen.getByText('1–1 of 1')).toBeInTheDocument();
  });

  it('saves an edit, and asks a reader to confirm doubtful words', async () => {
    renderAt();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Choice 1'), { target: { value: 'المحيط الأطلسي' } });
    fireEvent.click(within(dialog).getByLabelText('Choice 1 is right'));
    edit.mockRejectedValueOnce({
      response: {
        data: {
          code: 'CONTENT_NEEDS_READING',
          message: 'needs reading',
          errors: [{ rule: 'religion', code: 'other_religion', path: 'prompt.text', term: 'كنيسة', message: 'May be about a religion other than Islam.' }],
        },
      },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save and publish' }));
    expect(await within(dialog).findByText('«كنيسة»')).toBeInTheDocument();
    const saved = question({
      item: { ...question().item, input: { ...question().item.input, correctOptionId: 'q1a' } },
      edit: {
        removed: false,
        reason: null,
        policyKept: ['other_religion:كنيسة'],
        original: question().item,
        editedAt: '2026-12-13T10:00:00Z',
        editedBy: { id: 'a', name: 'Admin' },
        setAside: false,
      },
    });
    edit.mockResolvedValueOnce({ question: saved, publishedVersion: 7 });
    fireEvent.click(within(dialog).getByRole('button', { name: 'I read it: keep and save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(edit).toHaveBeenLastCalledWith('quiz-1', 'q1', {
      item: expect.objectContaining({
        id: 'q1',
        input: expect.objectContaining({
          correctOptionId: 'q1a',
          options: [
            { id: 'q1a', text: 'المحيط الأطلسي' },
            { id: 'q1b', text: 'الهادئ' },
          ],
        }),
      }),
      reason: undefined,
      keep: true,
    });
    expect(await screen.findByRole('button', { name: /Undo edit/ })).toBeInTheDocument();
    expect(screen.getByText('As the catalogue files have it')).toBeInTheDocument();
  });

  it('removes a question with a reason, and shows it can come back', async () => {
    renderAt();
    fireEvent.click(await screen.findByRole('button', { name: 'Remove' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/Why/), { target: { value: 'سؤال سخيف' } });
    remove.mockResolvedValueOnce({
      question: question({
        index: null,
        edit: {
          removed: true,
          reason: 'سؤال سخيف',
          policyKept: [],
          original: question().item,
          editedAt: '2026-12-13T10:00:00Z',
          editedBy: null,
          setAside: false,
        },
      }),
      publishedVersion: 8,
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(remove).toHaveBeenCalledWith('quiz-1', 'q1', 'سؤال سخيف'));
    expect(await screen.findByRole('button', { name: /Bring back/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('fills the quiz filter in one call, and shows the last results at once on return', async () => {
    const first = renderAt('/admin/lamma/questions?q=محيط');
    expect(await screen.findByText('نيوزيلندا موجودة في أنهي محيط؟')).toBeInTheDocument();
    expect(listQuizzes).toHaveBeenCalledTimes(1);
    expect(listQuizzes).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'catalog', limit: 200 }),
      expect.any(AbortSignal),
    );
    first.unmount();
    search.mockReturnValue(new Promise(() => undefined));
    renderAt('/admin/lamma/questions?q=محيط');
    expect(screen.getByText('نيوزيلندا موجودة في أنهي محيط؟')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /معلومات عامة/ })).toBeInTheDocument();
  });

  it('says when nothing matches', async () => {
    search.mockResolvedValue(page([]));
    renderAt('/admin/lamma/questions?state=removed');
    expect(await screen.findByText('No removed question matches.')).toBeInTheDocument();
  });
});
