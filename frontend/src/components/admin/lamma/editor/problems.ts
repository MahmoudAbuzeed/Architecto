import type { DraftProblem } from '@/types/lamma';

export function problemText(p: DraftProblem | string): string {
  if (typeof p === 'string') return p;
  return p.path ? `${p.path}: ${p.message}` : p.message;
}

/** Why a draft save failed, from Lamma's error body (`message`, `errors`, `details`). */
export function saveErrorText(error: unknown): string {
  const data = (error as { response?: { data?: Record<string, unknown> } })?.response?.data;
  if (!data) {
    return (error as { message?: string })?.message === 'Network Error'
      ? 'Cannot reach the Lamma server.'
      : ((error as { message?: string })?.message ?? 'Could not save.');
  }
  const list = [data.errors, data.details].find((x) => Array.isArray(x)) as unknown[] | undefined;
  const first = list?.slice(0, 3).map((x) => (typeof x === 'string' ? x : JSON.stringify(x)));
  const message = typeof data.message === 'string' ? data.message : 'Could not save.';
  return first?.length ? `${message} ${first.join('; ')}` : message;
}
