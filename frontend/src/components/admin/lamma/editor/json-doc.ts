import type { QuizDoc, QuizFormat } from '@/types/lamma';

export type ParsedDoc = { doc: QuizDoc; error?: undefined } | { doc?: undefined; error: string };

/** JSON text → a quiz document of `format`, or why it is not one. */
export function parseDocJson(text: string, format: QuizFormat): ParsedDoc {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (e) {
    return { error: `Not valid JSON: ${(e as Error).message}` };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { error: 'The document is a JSON object.' };
  }
  const doc = value as Partial<QuizDoc>;
  if (doc.format !== format) {
    return { error: `The format stays ${format}; make a new quiz for another format.` };
  }
  if (!Array.isArray(doc.items)) return { error: '"items" must be a list.' };
  if (!doc.settings || typeof doc.settings !== 'object') return { error: '"settings" is required.' };
  return { doc: { ...(doc as QuizDoc), version: 1 } };
}
