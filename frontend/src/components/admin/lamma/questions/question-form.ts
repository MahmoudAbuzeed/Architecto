import type { Difficulty, DocItem, PolicyViolation } from '@/types/lamma';

/**
 * The fields an admin edits on a catalogue question, and the way back to the
 * question Lamma stores. Pure: the dialog renders it, the spec checks it.
 */

/** Which form fits the question; anything else is edited as JSON. */
export type FormKind = 'mcq' | 'true_false' | 'typed' | 'json';

export interface QuestionForm {
  prompt: string;
  /** mcq: the choices, their ids kept (players' answers are scored by them). */
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
  /** true_false. */
  correct: boolean;
  /** typed: the answer and what else is accepted, one per line. */
  answer: string;
  aliases: string;
  difficulty: Difficulty | '';
  explanation: string;
  hint: string;
}

const TEXT_INPUTS = new Set(['typed', 'handwriting', 'voice']);

export function formKind(item: DocItem): FormKind {
  const input = item.input?.kind;
  if (input === 'mcq' && item.input.options?.length && item.input.options.every((o) => !o.mediaId))
    return 'mcq';
  if (input === 'true_false') return 'true_false';
  if (input && TEXT_INPUTS.has(input) && item.answer) return 'typed';
  return 'json';
}

export function toForm(item: DocItem): QuestionForm {
  return {
    prompt: item.prompt?.text ?? '',
    options: (item.input?.options ?? []).map((o) => ({ id: o.id, text: o.text ?? '' })),
    correctOptionId: item.input?.correctOptionId ?? '',
    correct: item.input?.correct === true,
    answer: item.answer?.canonical ?? '',
    aliases: (item.answer?.aliases ?? []).join('\n'),
    difficulty: item.difficulty ?? '',
    explanation: item.explanation ?? '',
    hint: item.hint ?? '',
  };
}

/** [item] with the form's values: nothing else of it (ids, pictures, columns…) changes. */
export function fromForm(item: DocItem, kind: FormKind, form: QuestionForm): DocItem {
  const next: DocItem = { ...item, prompt: { ...item.prompt, text: form.prompt.trim() } };
  if (!next.prompt.text && next.prompt.kind !== 'text') delete next.prompt.text;
  if (kind === 'mcq')
    next.input = {
      ...item.input,
      options: (item.input.options ?? []).map((o) => ({
        ...o,
        text: form.options.find((f) => f.id === o.id)?.text.trim() ?? o.text,
      })),
      correctOptionId: form.correctOptionId,
    };
  if (kind === 'true_false') next.input = { ...item.input, correct: form.correct };
  if (kind === 'typed') {
    const aliases = form.aliases
      .split('\n')
      .map((a) => a.trim())
      .filter(Boolean);
    next.answer = { ...item.answer, canonical: form.answer.trim() };
    if (aliases.length) next.answer.aliases = aliases;
    else delete next.answer.aliases;
  }
  for (const key of ['explanation', 'hint'] as const) {
    const value = form[key].trim();
    if (value) next[key] = value;
    else delete next[key];
  }
  if (form.difficulty) next.difficulty = form.difficulty;
  else delete next.difficulty;
  return next;
}

/** What keeps the form from being sent; the server checks the rest. */
export function formProblems(item: DocItem, kind: FormKind, form: QuestionForm): string[] {
  const out: string[] = [];
  if (!form.prompt.trim() && item.prompt?.kind === 'text') out.push('Write the question.');
  if (kind === 'mcq') {
    const texts = form.options.map((o) => o.text.trim());
    if (texts.some((t) => !t)) out.push('Every choice needs words.');
    if (new Set(texts).size !== texts.length) out.push('Two choices read the same.');
    if (!form.options.some((o) => o.id === form.correctOptionId)) out.push('Mark the right choice.');
  }
  if (kind === 'typed' && !form.answer.trim()) out.push('Write the answer.');
  return out;
}

/** The question edited as JSON: null with a reason when it does not parse into one. */
export function parseItemJson(text: string, itemId: string): { item: DocItem } | { error: string } {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (e) {
    return { error: `Not valid JSON: ${(e as Error).message}` };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return { error: 'The question must be one JSON object.' };
  const item = value as DocItem;
  if (!item.prompt || !item.input) return { error: 'A question needs a prompt and an input.' };
  return { item: { ...item, id: itemId } };
}

export type Refusal =
  | { kind: 'reading'; violations: PolicyViolation[]; message: string }
  | { kind: 'policy'; violations: PolicyViolation[]; message: string }
  | { kind: 'invalid'; lines: string[]; message: string }
  | { kind: 'other'; message: string };

/** Why Lamma refused a change, from the error it answered. */
export function refusalOf(error: unknown): Refusal {
  const data = (
    error as {
      response?: { data?: { code?: string; message?: string; errors?: unknown[]; details?: unknown[] } };
    }
  )?.response?.data;
  // `details` names the questions a refusal is about (not found, an input the pack cannot ask).
  const named = Array.isArray(data?.details) && data?.code !== 'VALIDATION' ? data.details.map(String) : [];
  const said = data?.message ?? (error as Error)?.message ?? 'Lamma refused the change.';
  const message = named.length ? `${said} (${named.join(', ')})` : said;
  const errors = Array.isArray(data?.errors) ? data.errors : [];
  switch (data?.code) {
    case 'CONTENT_NEEDS_READING':
      return { kind: 'reading', violations: errors as PolicyViolation[], message };
    case 'CONTENT_POLICY':
      return { kind: 'policy', violations: errors as PolicyViolation[], message };
    case 'INVALID_DOCUMENT':
      return { kind: 'invalid', lines: errors.map(String), message };
    default:
      return { kind: 'other', message };
  }
}

/**
 * Whether two versions of a question say the same, whatever the order of
 * their keys. Pictures are left out: an edit cannot change them, and one
 * version may name them by asset id.
 */
export function sameWords(a: DocItem, b: DocItem): boolean {
  const flat = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(flat)
      : value && typeof value === 'object'
        ? Object.fromEntries(
            Object.entries(value as Record<string, unknown>)
              .filter(([key, v]) => key !== 'mediaId' && v !== undefined)
              .sort(([x], [y]) => (x < y ? -1 : 1))
              .map(([key, v]) => [key, flat(v)]),
          )
        : value;
  return JSON.stringify(flat(a)) === JSON.stringify(flat(b));
}

/** The question as a card shows it: words, choices with the right one, or the answer. */
export function questionLines(item: DocItem): {
  prompt: string;
  choices: Array<{ text: string; correct: boolean }>;
  answer?: string;
} {
  const input = item.input ?? { kind: 'typed' };
  const choices =
    input.kind === 'mcq'
      ? (input.options ?? []).map((o) => ({ text: o.text ?? '—', correct: o.id === input.correctOptionId }))
      : input.kind === 'true_false'
        ? [
            { text: 'True', correct: input.correct === true },
            { text: 'False', correct: input.correct === false },
          ]
        : [];
  const answer = item.answer
    ? [item.answer.display ?? item.answer.canonical, ...(item.answer.aliases ?? [])].join(' · ')
    : undefined;
  return { prompt: item.prompt?.text ?? '', choices, answer };
}
