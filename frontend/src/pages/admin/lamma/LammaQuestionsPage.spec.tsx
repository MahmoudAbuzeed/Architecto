import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { CatalogQuestion, QuestionPage } from '@/types/lamma';
import { clearCache } from '@/lib/request-cache';

const search = vi.fn();
const edit = vi.fn();
const remove = vi.fn();
const restore = vi.fn();
const transfer = vi.fn();
vi.mock('@/services/lamma/question.service', () => ({
  lammaQuestionService: {
    search: (...a: unknown[]) => search(...a),
    edit: (...a: unknown[]) => edit(...a),
    remove: (...a: unknown[]) => remove(...a),
    restore: (...a: unknown[]) => restore(...a),
    transfer: (...a: unknown[]) => transfer(...a),
  },
}));
const listQuizzes = vi.fn();
vi.mock('@/services/lamma/quiz.service', () => ({
  lammaQuizService: { list: (...a: unknown[]) => listQuizzes(...a) },
}));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import LammaQuestionsPage from './LammaQuestionsPage';
import { toast } from '@/lib/toast';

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
    listQuizzes.mockImplementation(({ source }: { source: string }) =>
      Promise.resolve({
        items:
          source === 'house'
            ? [
                {
                  id: 'house-1',
                  title: 'باقة الجمعة',
                  status: 'DRAFT',
                  itemCount: 12,
                  format: 'MULTIPLE_CHOICE',
                  source: 'house',
                  catalogSlug: null,
                },
              ]
            : [
                {
                  id: 'quiz-1',
                  title: 'معلومات عامة',
                  status: 'FEATURED',
                  itemCount: 3000,
                  format: 'MULTIPLE_CHOICE',
                  source: 'catalog',
                  catalogSlug: 'topic-general-knowledge',
                },
                {
                  id: 'quiz-2',
                  title: 'جغرافيا',
                  status: 'FEATURED',
                  itemCount: 2500,
                  format: 'MULTIPLE_CHOICE',
                  source: 'catalog',
                  catalogSlug: 'topic-geography',
                },
              ],
        total: source === 'catalog' ? 2 : 1,
        page: 0,
        pageSize: 200,
      }),
    );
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
      expect.objectContaining({ source: 'catalog', page: 0, pageSize: 200 }),
      expect.any(AbortSignal),
    );
    first.unmount();
    search.mockReturnValue(new Promise(() => undefined));
    renderAt('/admin/lamma/questions?q=محيط');
    expect(screen.getByText('نيوزيلندا موجودة في أنهي محيط؟')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /معلومات عامة/ })).toBeInTheDocument();
  });

  it('shows a question put here from another pack, and takes it out for good', async () => {
    const added = question({
      quizId: 'quiz-2',
      quizTitle: 'جغرافيا',
      item: { ...question().item, id: 'amj1x0aa00a1b2' },
      edit: {
        removed: false,
        added: true,
        source: { quizId: 'quiz-1', itemId: 'q1' },
        reason: null,
        policyKept: [],
        original: { ...question().item, id: 'amj1x0aa00a1b2' },
        editedAt: '2026-12-15T10:00:00Z',
        editedBy: { id: 'a', name: 'Admin' },
        setAside: false,
      },
    });
    search.mockResolvedValue(page([added]));
    renderAt('/admin/lamma/questions?state=added');
    expect(await screen.findByText('نيوزيلندا موجودة في أنهي محيط؟')).toBeInTheDocument();
    expect(search).toHaveBeenCalledWith(expect.objectContaining({ state: 'added' }), expect.any(AbortSignal));
    // The filter pill, and the mark on the question.
    expect(screen.getAllByText('Added')).toHaveLength(2);
    expect(screen.getByText(/Added by Admin/)).toBeInTheDocument();
    // Its own quiz is named once the quiz list is in.
    expect(await screen.findByRole('link', { name: 'معلومات عامة' })).toHaveAttribute(
      'href',
      '/admin/lamma/quizzes/quiz-1',
    );
    // Nothing was rewritten, so there is nothing to undo.
    expect(screen.queryByRole('button', { name: /Undo edit/ })).not.toBeInTheDocument();
    expect(screen.getAllByText('Edited')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/leaves for good/)).toBeInTheDocument();
    remove.mockResolvedValueOnce({ question: null, publishedVersion: 9 });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.queryByText('نيوزيلندا موجودة في أنهي محيط؟')).not.toBeInTheDocument());
    expect(remove).toHaveBeenCalledWith('quiz-2', 'amj1x0aa00a1b2', undefined);
  });

  it('sends ticked questions to another pack, after a reader keeps doubtful words', async () => {
    renderAt();
    fireEvent.click(await screen.findByRole('checkbox', { name: /Select نيوزيلندا/ }));
    expect(screen.getByText('1 question selected')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Send to another pack/ }));
    const dialog = await screen.findByRole('dialog');
    // Lamma's own packs, the admins' first, without the quiz the question is in.
    const packs = await within(dialog).findAllByRole('radio', { name: /باقة|جغرافيا|معلومات/ });
    expect(packs.map((r) => r.getAttribute('aria-label'))).toEqual(['باقة الجمعة', 'جغرافيا']);
    const send = () => within(dialog).getByRole('button', { name: /^(Copy|Move) 1 question$/ });
    expect(send()).toBeDisabled();
    fireEvent.click(within(dialog).getByRole('radio', { name: 'جغرافيا' }));
    expect(within(dialog).getByText(/Goes live at once/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('radio', { name: /Move/ }));

    transfer.mockRejectedValueOnce({
      response: {
        data: {
          code: 'CONTENT_NEEDS_READING',
          message: 'needs reading',
          errors: [
            {
              rule: 'religion',
              code: 'other_religion',
              path: 'prompt.text',
              term: 'كنيسة',
              message: 'May be about a religion other than Islam.',
              itemId: 'q1',
            },
          ],
        },
      },
    });
    fireEvent.click(send());
    expect(await within(dialog).findByText('«كنيسة»')).toBeInTheDocument();
    transfer.mockResolvedValueOnce({
      mode: 'move',
      to: { quizId: 'quiz-2', title: 'جغرافيا', catalogSlug: 'topic-geography', publishedVersion: 4, draft: false },
      from: [
        {
          quizId: 'quiz-1',
          title: 'معلومات عامة',
          catalogSlug: 'topic-general-knowledge',
          publishedVersion: 8,
          draft: false,
        },
      ],
      questions: [{ from: { quizId: 'quiz-1', itemId: 'q1' }, itemId: 'amj1x0aa00a1b2' }],
    });
    const searches = search.mock.calls.length;
    fireEvent.click(within(dialog).getByRole('button', { name: 'I read them: keep and move' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(transfer).toHaveBeenLastCalledWith({
      toQuizId: 'quiz-2',
      mode: 'move',
      questions: [{ quizId: 'quiz-1', itemId: 'q1' }],
      reason: undefined,
      keep: true,
    });
    expect(toast.success).toHaveBeenCalledWith('1 question moved to «جغرافيا»: version 4 is live.');
    expect(screen.queryByText('1 question selected')).not.toBeInTheDocument();
    // The list is read again: the question left its quiz.
    await waitFor(() => expect(search.mock.calls.length).toBeGreaterThan(searches));
  });

  it('says when nothing matches', async () => {
    search.mockResolvedValue(page([]));
    renderAt('/admin/lamma/questions?state=removed');
    expect(await screen.findByText('No removed question matches.')).toBeInTheDocument();
  });
});
