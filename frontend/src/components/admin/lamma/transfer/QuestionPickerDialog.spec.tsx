import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { CatalogQuestion, TransferResult } from '@/types/lamma';
import { clearCache } from '@/lib/request-cache';

const search = vi.fn();
const transfer = vi.fn();
vi.mock('@/services/lamma/question.service', () => ({
  lammaQuestionService: {
    search: (...a: unknown[]) => search(...a),
    transfer: (...a: unknown[]) => transfer(...a),
  },
}));
const listQuizzes = vi.fn();
vi.mock('@/services/lamma/quiz.service', () => ({
  lammaQuizService: { list: (...a: unknown[]) => listQuizzes(...a) },
}));

import { QuestionPickerDialog } from './QuestionPickerDialog';

const question = (id: string, text: string): CatalogQuestion => ({
  quizId: 'quiz-1',
  quizTitle: 'معلومات عامة',
  slug: 'topic-general-knowledge',
  format: 'MULTIPLE_CHOICE',
  bank: true,
  index: 0,
  item: {
    id,
    prompt: { kind: 'text', text },
    input: {
      kind: 'mcq',
      options: [
        { id: `${id}a`, text: 'الأطلسي' },
        { id: `${id}b`, text: 'الهادئ' },
      ],
      correctOptionId: `${id}b`,
    },
    difficulty: 'EASY',
  },
  pictures: [],
  edit: null,
});

const done: TransferResult = {
  mode: 'copy',
  to: { quizId: 'house-1', title: 'باقة الجمعة', catalogSlug: null, publishedVersion: null, draft: true },
  from: [],
  questions: [{ from: { quizId: 'quiz-1', itemId: 'q2' }, itemId: 'amj1x0aa00a1b2' }],
};

describe('QuestionPickerDialog', () => {
  const onDone = vi.fn();
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    clearCache();
    search.mockResolvedValue({
      items: [question('q1', 'نيوزيلندا في أنهي محيط؟'), question('q2', 'أطول نهر في العالم؟')],
      total: 2,
      page: 0,
      pageSize: 30,
    });
    listQuizzes.mockImplementation(({ source }: { source: string }) =>
      Promise.resolve({
        items:
          source === 'catalog'
            ? [{ id: 'quiz-1', title: 'معلومات عامة', status: 'FEATURED', itemCount: 3000, source: 'catalog' }]
            : [],
        total: source === 'catalog' ? 1 : 0,
        page: 0,
        pageSize: 200,
      }),
    );
  });

  const open = (before?: () => Promise<boolean>) =>
    render(
      <QuestionPickerDialog
        toQuizId="house-1"
        toTitle="باقة الجمعة"
        before={before}
        onClose={onClose}
        onDone={onDone}
      />,
    );

  it('copies the ticked catalogue questions into the pack, once its draft is saved', async () => {
    const before = vi.fn().mockResolvedValue(true);
    open(before);
    const send = () => screen.getByRole('button', { name: /^Copy \d+ questions?$/ });
    expect(await screen.findByText('أطول نهر في العالم؟')).toBeInTheDocument();
    // The right answer is shown beside each question.
    expect(screen.getAllByText('الهادئ')).toHaveLength(2);
    expect(send()).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Add أطول نهر في العالم؟' }));
    transfer.mockResolvedValueOnce(done);
    fireEvent.click(send());
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(done));
    expect(before).toHaveBeenCalledTimes(1);
    expect(transfer).toHaveBeenCalledWith({
      toQuizId: 'house-1',
      mode: 'copy',
      questions: [{ quizId: 'quiz-1', itemId: 'q2' }],
      keep: undefined,
    });
  });

  it('sends nothing while the draft cannot be saved, and shows why Lamma refused', async () => {
    const before = vi.fn().mockResolvedValue(false);
    open(before);
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Add نيوزيلندا في أنهي محيط؟' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy 1 question' }));
    expect(await screen.findByText(/Save the draft first/)).toBeInTheDocument();
    expect(transfer).not.toHaveBeenCalled();

    before.mockResolvedValue(true);
    transfer.mockRejectedValueOnce({
      response: {
        data: {
          code: 'INVALID_DOCUMENT',
          message: 'Invalid',
          errors: ['باقة الجمعة: items/3/id must match pattern'],
        },
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Copy 1 question' }));
    expect(await screen.findByText('باقة الجمعة: items/3/id must match pattern')).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('searches by words and by quiz', async () => {
    open();
    await screen.findByText('أطول نهر في العالم؟');
    fireEvent.change(screen.getByLabelText('Search questions'), { target: { value: 'نهر' } });
    await waitFor(() =>
      expect(search).toHaveBeenLastCalledWith(
        { q: 'نهر', quizId: undefined, page: undefined },
        expect.any(AbortSignal),
      ),
    );
    fireEvent.change(await screen.findByLabelText('Quiz'), { target: { value: 'quiz-1' } });
    await waitFor(() =>
      expect(search).toHaveBeenLastCalledWith(
        { q: 'نهر', quizId: 'quiz-1', page: undefined },
        expect.any(AbortSignal),
      ),
    );
  });
});
