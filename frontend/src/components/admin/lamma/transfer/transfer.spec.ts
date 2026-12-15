import { describe, expect, it } from 'vitest';
import type { QuizRow, TransferResult } from '@/types/lamma';
import { isTransferable, packChoices, questionLabel, transferSummary } from './transfer';

const pack = (patch: Partial<QuizRow>): QuizRow =>
  ({
    id: 'p',
    title: 'Pack',
    format: 'MULTIPLE_CHOICE',
    status: 'LAB',
    source: 'catalog',
    catalogSlug: null,
    itemCount: 10,
    isPremium: false,
    ...patch,
  }) as QuizRow;

describe('questions between packs', () => {
  it('offers only Lamma’s own packs whose questions stand alone', () => {
    expect(isTransferable(pack({}))).toBe(true);
    expect(isTransferable(pack({ source: 'house', status: 'DRAFT', format: 'CLASSIC' }))).toBe(true);
    expect(isTransferable(pack({ source: 'community' }))).toBe(false);
    expect(isTransferable(pack({ source: 'ai' }))).toBe(false);
    expect(isTransferable(pack({ format: 'MAP' }))).toBe(false);
    expect(isTransferable(pack({ status: 'REMOVED' }))).toBe(false);
  });

  it('lists the packs to send to: the admins’ own first, without the source, by words', () => {
    const rows = [
      pack({ id: 'c2', title: 'علوم', catalogSlug: 'topic-science' }),
      pack({ id: 'c1', title: 'تاريخ', catalogSlug: 'topic-history' }),
      pack({ id: 'h1', title: 'باقة الجمعة', source: 'house' }),
      pack({ id: 'x', title: 'Players', source: 'community' }),
      pack({ id: 'g', title: 'Grid', format: 'GRID' }),
    ];
    expect(packChoices(rows).map((r) => r.id)).toEqual(['h1', 'c1', 'c2']);
    expect(packChoices(rows, ['c1']).map((r) => r.id)).toEqual(['h1', 'c2']);
    expect(packChoices(rows, [], 'SCIENCE').map((r) => r.id)).toEqual(['c2']);
    expect(packChoices(rows, [], ' الجمعة ').map((r) => r.id)).toEqual(['h1']);
  });

  it('names a question by its words, its answer or its id', () => {
    expect(questionLabel({ id: 'q1', prompt: { kind: 'text', text: ' ما العاصمة؟ ' }, input: { kind: 'typed' } })).toBe(
      'ما العاصمة؟',
    );
    expect(
      questionLabel({
        id: 'q2',
        prompt: { kind: 'image', mediaId: 'm1' },
        input: { kind: 'typed' },
        answer: { canonical: 'القاهرة' },
      }),
    ).toBe('القاهرة');
    expect(questionLabel({ id: 'q3', prompt: { kind: 'image', mediaId: 'm1' }, input: { kind: 'mcq' } })).toBe('q3');
  });

  it('says what a transfer did', () => {
    const result = (patch: Partial<TransferResult['to']>, mode: 'copy' | 'move', n: number): TransferResult => ({
      mode,
      to: { quizId: 'b', title: 'علوم', catalogSlug: 'topic-science', publishedVersion: 12, draft: false, ...patch },
      from: [],
      questions: Array.from({ length: n }, (_, i) => ({
        from: { quizId: 'a', itemId: `q${i}` },
        itemId: `n${i}`,
      })),
    });
    expect(transferSummary(result({}, 'copy', 3))).toBe('3 questions copied to «علوم»: version 12 is live.');
    expect(transferSummary(result({}, 'move', 1))).toBe('1 question moved to «علوم»: version 12 is live.');
    expect(transferSummary(result({ publishedVersion: null }, 'copy', 2))).toBe('2 questions copied to «علوم».');
    expect(transferSummary(result({ draft: true, publishedVersion: null, catalogSlug: null }, 'move', 2))).toBe(
      '2 questions moved into the draft of «علوم». Publish it from its editor to reach players.',
    );
  });
});
