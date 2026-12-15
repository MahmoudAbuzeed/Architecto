import { describe, expect, it } from 'vitest';
import type { DocItem } from '@/types/lamma';
import {
  formKind,
  formProblems,
  fromForm,
  parseItemJson,
  questionLines,
  refusalOf,
  sameWords,
  toForm,
} from './question-form';

const mcq: DocItem = {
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
  explanation: 'جزيرتين كبيرتين.',
};

describe('question form', () => {
  it('picks a form by the question’s input', () => {
    expect(formKind(mcq)).toBe('mcq');
    expect(formKind({ ...mcq, input: { kind: 'true_false', correct: true } })).toBe('true_false');
    expect(formKind({ ...mcq, input: { kind: 'typed' }, answer: { canonical: 'x' } })).toBe('typed');
    expect(formKind({ ...mcq, input: { kind: 'typed' } })).toBe('json');
    expect(
      formKind({ ...mcq, input: { kind: 'mcq', options: [{ id: 'a', mediaId: 'p1' }] } }),
    ).toBe('json');
    expect(formKind({ ...mcq, input: { kind: 'tap_region' } })).toBe('json');
  });

  it('writes back only what the form holds, ids and pictures kept', () => {
    const pictured: DocItem = { ...mcq, prompt: { kind: 'image', mediaId: 'p3', text: 'علم أي دولة؟' } };
    const form = toForm(pictured);
    form.prompt = '  ';
    form.options[0].text = ' المحيط الأطلسي ';
    form.correctOptionId = 'q1a';
    form.explanation = '';
    form.hint = 'تلميح';
    form.difficulty = 'HARD';
    const out = fromForm(pictured, 'mcq', form);
    expect(out).toEqual({
      id: 'q1',
      prompt: { kind: 'image', mediaId: 'p3' },
      input: {
        kind: 'mcq',
        options: [
          { id: 'q1a', text: 'المحيط الأطلسي' },
          { id: 'q1b', text: 'الهادئ' },
        ],
        correctOptionId: 'q1a',
      },
      difficulty: 'HARD',
      hint: 'تلميح',
    });
    expect(pictured.explanation).toBe('جزيرتين كبيرتين.');
  });

  it('writes a typed answer and its accepted forms, and a true/false', () => {
    const typed: DocItem = {
      id: 't',
      prompt: { kind: 'text', text: 'عاصمة مصر؟' },
      input: { kind: 'typed' },
      answer: { canonical: 'القاهرة', aliases: ['cairo'] },
    };
    const form = toForm(typed);
    expect(form.aliases).toBe('cairo');
    form.answer = ' القاهره ';
    form.aliases = '\n';
    form.difficulty = '';
    expect(fromForm(typed, 'typed', form).answer).toEqual({ canonical: 'القاهره' });
    form.aliases = 'Cairo\n القاهرة ';
    expect(fromForm(typed, 'typed', form).answer?.aliases).toEqual(['Cairo', 'القاهرة']);
    const tf: DocItem = { ...typed, input: { kind: 'true_false', correct: false } };
    expect(fromForm(tf, 'true_false', { ...toForm(tf), correct: true }).input).toEqual({
      kind: 'true_false',
      correct: true,
    });
  });

  it('says what is missing before anything is sent', () => {
    const form = toForm(mcq);
    expect(formProblems(mcq, 'mcq', form)).toEqual([]);
    form.prompt = '';
    form.options[1].text = 'الأطلسي';
    form.correctOptionId = 'zz';
    expect(formProblems(mcq, 'mcq', form)).toEqual([
      'Write the question.',
      'Two choices read the same.',
      'Mark the right choice.',
    ]);
    form.options[0].text = ' ';
    expect(formProblems(mcq, 'mcq', form)).toContain('Every choice needs words.');
    expect(formProblems(mcq, 'typed', { ...toForm(mcq), answer: '' })).toEqual(['Write the answer.']);
  });

  it('reads a question written as JSON, its id kept', () => {
    expect(parseItemJson(JSON.stringify({ ...mcq, id: 'other' }), 'q1')).toEqual({ item: mcq });
    expect(parseItemJson('{', 'q1')).toMatchObject({ error: expect.stringContaining('Not valid JSON') });
    expect(parseItemJson('[]', 'q1')).toEqual({ error: 'The question must be one JSON object.' });
    expect(parseItemJson('{"id":"x"}', 'q1')).toEqual({ error: 'A question needs a prompt and an input.' });
  });

  it('tells the refusals apart', () => {
    const answer = (code: string, errors: unknown[]) => ({
      response: { data: { code, message: 'no', errors } },
    });
    const sign = { rule: 'religion', code: 'other_religion', path: 'prompt.text', term: 'كنيسة', message: 'm' };
    expect(refusalOf(answer('CONTENT_NEEDS_READING', [sign]))).toEqual({
      kind: 'reading',
      violations: [sign],
      message: 'no',
    });
    expect(refusalOf(answer('CONTENT_POLICY', [sign])).kind).toBe('policy');
    expect(refusalOf(answer('INVALID_DOCUMENT', ['item q2 asks the same question as q1']))).toEqual({
      kind: 'invalid',
      lines: ['item q2 asks the same question as q1'],
      message: 'no',
    });
    expect(refusalOf(new Error('offline'))).toEqual({ kind: 'other', message: 'offline' });
    // A refusal about some of several questions names them.
    expect(
      refusalOf({
        response: { data: { code: 'QUESTION_NOT_FOUND', message: 'Not found', details: ['q7', 'q9'] } },
      }),
    ).toEqual({ kind: 'other', message: 'Not found (q7, q9)' });
  });

  it('tells a rewritten question from the same one stored another way', () => {
    const picture: DocItem = { ...mcq, prompt: { kind: 'image', mediaId: 'x1a2b3', text: 'علم أي دولة؟' } };
    const stored: DocItem = {
      difficulty: 'EASY',
      explanation: 'جزيرتين كبيرتين.',
      input: picture.input,
      prompt: { text: 'علم أي دولة؟', mediaId: 'cat-commons-flag', kind: 'image' },
      id: 'q1',
    };
    expect(sameWords(picture, stored)).toBe(true);
    expect(sameWords(picture, { ...stored, explanation: 'شرح آخر.' })).toBe(false);
    expect(sameWords(mcq, { ...mcq, input: { ...mcq.input, correctOptionId: 'q1a' } })).toBe(false);
  });

  it('shows a question’s choices with the right one, or its answer', () => {
    expect(questionLines(mcq)).toEqual({
      prompt: mcq.prompt.text,
      choices: [
        { text: 'الأطلسي', correct: false },
        { text: 'الهادئ', correct: true },
      ],
      answer: undefined,
    });
    expect(
      questionLines({ ...mcq, input: { kind: 'true_false', correct: false } }).choices,
    ).toEqual([
      { text: 'True', correct: false },
      { text: 'False', correct: true },
    ]);
    expect(
      questionLines({ ...mcq, input: { kind: 'typed' }, answer: { canonical: 'a', aliases: ['b'] } }),
    ).toMatchObject({ choices: [], answer: 'a · b' });
  });
});
