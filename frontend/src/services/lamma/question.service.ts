import lamma from './client';
import type {
  DocItem,
  QuestionChange,
  QuestionLevel,
  QuestionPage,
  QuestionState,
  TransferRequest,
  TransferResult,
} from '@/types/lamma';

const id = encodeURIComponent;
const path = (quizId: string, itemId: string) => `/admin/questions/${id(quizId)}/${id(itemId)}`;

export interface QuestionQuery {
  /** Words of the question, its choices or explanation, or a question id. */
  q?: string;
  quizId?: string;
  difficulty?: QuestionLevel;
  state?: QuestionState;
  /** From 0. */
  page?: number;
}

/**
 * Catalogue questions: found, rewritten, taken out and given back. Each change
 * publishes the quiz's next version at once and outlives deploys. The changes
 * answer refusals with the problems in `errors`, which the editor shows itself.
 */
export const lammaQuestionService = {
  search: (query: QuestionQuery, signal?: AbortSignal) =>
    lamma.get<QuestionPage>('/admin/questions', { params: query, signal }).then((r) => r.data),
  edit: (quizId: string, itemId: string, body: { item: DocItem; reason?: string; keep?: boolean }) =>
    lamma
      .put<QuestionChange>(path(quizId, itemId), body, { suppressErrorToast: true })
      .then((r) => r.data),
  remove: (quizId: string, itemId: string, reason?: string) =>
    lamma
      .delete<QuestionChange>(path(quizId, itemId), { data: { reason }, suppressErrorToast: true })
      .then((r) => r.data),
  restore: (quizId: string, itemId: string) =>
    lamma
      .post<QuestionChange>(`${path(quizId, itemId)}/restore`, undefined, { suppressErrorToast: true })
      .then((r) => r.data),
  /**
   * Copies or moves questions into another of Lamma's own packs. A catalogue
   * quiz publishes at once; a pack made as «لمّة» takes them in its draft.
   */
  transfer: (body: TransferRequest) =>
    lamma
      .post<TransferResult>('/admin/questions/transfer', body, { suppressErrorToast: true })
      .then((r) => r.data),
};
