import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { QuizRow } from '@/types/lamma';

/** Every pack of one source, a page of 200 at a time (the catalogue is about 120). */
async function loadSource(source: 'house' | 'catalog', signal?: AbortSignal): Promise<QuizRow[]> {
  const out: QuizRow[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < 5; i++) {
    const page = await lammaQuizService.list({ source, sort: 'new', limit: 200, cursor }, signal);
    out.push(...page.items);
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return out;
}

/** Lamma's own packs: the ones made as «لمّة» and the catalogue. */
export async function loadOwnPacks(signal?: AbortSignal): Promise<QuizRow[]> {
  const [house, catalog] = await Promise.all([loadSource('house', signal), loadSource('catalog', signal)]);
  return [...house, ...catalog];
}
