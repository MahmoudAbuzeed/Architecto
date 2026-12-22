import { lammaQuizService, type QuizListQuery } from '@/services/lamma/quiz.service';
import type { QuizRow } from '@/types/lamma';

/** Every quiz a query matches, 200 a page (the catalogue, about 120, is one), at most 1,000. */
export async function listEveryQuiz(
  query: Omit<QuizListQuery, 'page' | 'pageSize'>,
  signal?: AbortSignal,
): Promise<QuizRow[]> {
  const out: QuizRow[] = [];
  for (let page = 0; page < 5; page++) {
    const res = await lammaQuizService.list({ ...query, page, pageSize: 200 }, signal);
    out.push(...res.items);
    if ((page + 1) * res.pageSize >= res.total) break;
  }
  return out;
}

/** Lamma's own packs: the ones made as «لمّة» and the catalogue. */
export async function loadOwnPacks(signal?: AbortSignal): Promise<QuizRow[]> {
  const [house, catalog] = await Promise.all([
    listEveryQuiz({ source: 'house', sort: 'new' }, signal),
    listEveryQuiz({ source: 'catalog', sort: 'new' }, signal),
  ]);
  return [...house, ...catalog];
}
