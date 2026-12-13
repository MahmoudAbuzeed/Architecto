import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterBar, FilterPills, PageHeader } from '@/components/admin/primitives';
import { Spinner } from '@/components/admin/lamma/ui';
import { useAction } from '@/components/admin/lamma/useAction';
import { QuestionCard } from '@/components/admin/lamma/questions/QuestionCard';
import { QuestionEditDialog } from '@/components/admin/lamma/questions/QuestionEditDialog';
import { refusalOf } from '@/components/admin/lamma/questions/question-form';
import { lammaQuestionService, type QuestionQuery } from '@/services/lamma/question.service';
import { LAMMA_CACHE } from '@/services/lamma/client';
import { readCache, writeCache } from '@/lib/request-cache';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import { toast } from '@/lib/toast';
import { isCancelledRequest } from '@/lib/api-error';
import type {
  CatalogQuestion,
  QuestionChange,
  QuestionLevel,
  QuestionPage,
  QuestionState,
  QuizRow,
} from '@/types/lamma';

const keyOf = (q: Pick<CatalogQuestion, 'quizId'> & { item: { id: string } }) => `${q.quizId}/${q.item.id}`;

const QUIZZES_KEY = `${LAMMA_CACHE}questions:quizzes`;
const resultKey = (query: QuestionQuery) => `${LAMMA_CACHE}questions:${JSON.stringify(query)}`;

/** Every catalogue quiz, for the quiz filter: one page of up to 200 (the catalogue is about 120). */
async function loadCatalogQuizzes(signal: AbortSignal): Promise<QuizRow[]> {
  const out: QuizRow[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < 5; i++) {
    const page = await lammaQuizService.list({ source: 'catalog', sort: 'new', limit: 200, cursor }, signal);
    out.push(...page.items);
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return out.filter((q) => q.status !== 'REMOVED').sort((a, b) => a.title.localeCompare(b.title, 'ar'));
}

const announce = (verb: string, change: QuestionChange) =>
  toast.success(
    change.publishedVersion === null
      ? `Question ${verb}.`
      : `Question ${verb}: version ${change.publishedVersion} is live.`,
  );

/** Refusals of a removal or an undo, as one toast. */
function toastRefusal(error: unknown) {
  const refusal = refusalOf(error);
  toast.error(refusal.kind === 'invalid' ? `${refusal.message} ${refusal.lines.join(' · ')}` : refusal.message);
}

/**
 * The launch catalogue's questions (topics and every other catalogue quiz):
 * found by their words, rewritten, taken out and given back. Lamma keeps each
 * change over the catalogue files, so it survives deploys.
 */
export default function LammaQuestionsPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const quizId = params.get('quizId') ?? '';
  const difficulty = (params.get('difficulty') ?? '') as '' | QuestionLevel;
  const state = (params.get('state') ?? 'all') as QuestionState;
  const page = Math.max(0, Number(params.get('page') ?? 0) || 0);
  const [search, setSearch] = useState(q);

  const query: QuestionQuery = useMemo(
    () => ({
      q: q || undefined,
      quizId: quizId || undefined,
      difficulty: difficulty || undefined,
      state: state === 'all' ? undefined : state,
      page: page || undefined,
    }),
    [q, quizId, difficulty, state, page],
  );
  const key = resultKey(query);

  const [quizzes, setQuizzes] = useState<QuizRow[]>(() => readCache<QuizRow[]>(QUIZZES_KEY) ?? []);
  const [result, setResult] = useState<QuestionPage | null>(() => readCache<QuestionPage>(key) ?? null);
  /** The search the questions on screen answer: dimmed while another one loads. */
  const [resultFor, setResultFor] = useState<string | null>(() => (readCache(key) ? key : null));
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<CatalogQuestion | null>(null);
  const action = useAction();

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== q) set({ q: search.trim() });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    const ctrl = new AbortController();
    loadCatalogQuizzes(ctrl.signal)
      .then((list) => {
        writeCache(QUIZZES_KEY, list);
        setQuizzes(list);
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    const cached = readCache<QuestionPage>(key);
    if (cached) {
      setResult(cached);
      setResultFor(key);
    }
    setLoading(true);
    setError(false);
    lammaQuestionService
      .search(query, ctrl.signal)
      .then((res) => {
        setResult(res);
        setResultFor(key);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (isCancelledRequest(e)) return;
        setError(true);
        setLoading(false);
      });
    return () => ctrl.abort();
  }, [key, query, reload]);

  // What is on screen, the admin's own changes included, is what comes back next time.
  useEffect(() => {
    if (result && resultFor) writeCache(resultFor, result);
  }, [result, resultFor]);

  /** Puts the question Lamma answered in place of the one on screen. */
  const apply = (change: QuestionChange) =>
    setResult((r) =>
      r && {
        ...r,
        items: r.items.map((x) => (keyOf(x) === keyOf(change.question) ? change.question : x)),
      },
    );

  const remove = (question: CatalogQuestion) =>
    action.ask({
      title: 'Remove this question?',
      description: (
        <>
          Players stop getting it as soon as you confirm, in every new round. It stays out through deploys
          until you bring it back.
          <span className="mt-2 block font-medium" dir="auto">
            {question.item.prompt?.text}
          </span>
        </>
      ),
      confirmLabel: 'Remove',
      destructive: true,
      reason: 'optional',
      reasonLabel: 'Why',
      run: async (reason) => {
        try {
          const change = await lammaQuestionService.remove(question.quizId, question.item.id, reason);
          apply(change);
          announce('removed', change);
        } catch (e) {
          toastRefusal(e);
          throw e;
        }
      },
    });

  const restore = (question: CatalogQuestion) =>
    action.ask({
      title: question.edit?.removed ? 'Bring this question back?' : 'Undo this edit?',
      description: 'The question goes back to what the catalogue files say.',
      confirmLabel: question.edit?.removed ? 'Bring back' : 'Undo edit',
      run: async () => {
        try {
          const change = await lammaQuestionService.restore(question.quizId, question.item.id);
          apply(change);
          announce(question.edit?.removed ? 'brought back' : 'restored', change);
        } catch (e) {
          toastRefusal(e);
          throw e;
        }
      },
    });

  const select = 'h-9 rounded-md border border-input bg-background px-2 text-sm max-w-[16rem]';
  const total = result?.total ?? 0;
  const pageSize = result?.pageSize ?? 30;
  const from = total ? page * pageSize + 1 : 0;
  const to = Math.min(total, (page + 1) * pageSize);
  const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
  const quizOptions = useMemo(
    () =>
      quizzes.map((quiz) => (
        <option key={quiz.id} value={quiz.id}>
          {quiz.title} ({quiz.itemCount})
        </option>
      )),
    [quizzes],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Questions"
        description="Find any catalogue question by its words, fix it or take it out. Changes go live at once and stay through deploys."
      />
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder="Words of a question, or its id">
        <select className={select} value={quizId} onChange={(e) => set({ quizId: e.target.value })} aria-label="Quiz">
          <option value="">Every catalogue quiz</option>
          {quizOptions}
        </select>
        <select
          className={select}
          value={difficulty}
          onChange={(e) => set({ difficulty: e.target.value })}
          aria-label="Level"
        >
          <option value="">Any level</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </FilterBar>
      <FilterPills<QuestionState>
        value={state}
        onChange={(v) => set({ state: v === 'all' ? '' : v })}
        options={[
          { value: 'all', label: 'Live' },
          { value: 'edited', label: 'Edited' },
          { value: 'removed', label: 'Removed' },
        ]}
      />

      {loading && !result ? (
        <Spinner />
      ) : error ? (
        <Card className="py-8 text-center text-sm text-muted-foreground space-y-2">
          <div>Could not load the questions.</div>
          <Button size="sm" variant="outline" onClick={() => setReload((n) => n + 1)}>
            Try again
          </Button>
        </Card>
      ) : (
        <div className={`space-y-3 ${loading && resultFor !== key ? 'opacity-60' : ''}`}>
          <div className="text-sm text-muted-foreground">
            {total ? `${from.toLocaleString()}–${to.toLocaleString()} of ${total.toLocaleString()}` : null}
          </div>
          {result?.items.length === 0 && (
            <Card className="py-10 text-center text-sm text-muted-foreground">
              {state === 'removed'
                ? 'No removed question matches.'
                : state === 'edited'
                  ? 'No edited question matches.'
                  : 'No question matches these filters.'}
            </Card>
          )}
          {result?.items.map((question) => (
            <QuestionCard
              key={keyOf(question)}
              question={question}
              onEdit={() => setEditing(question)}
              onRemove={() => remove(question)}
              onRestore={() => restore(question)}
            />
          ))}
          {total > pageSize && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => set({ page: String(page - 1) })}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums">
                Page {page + 1} of {lastPage + 1}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= lastPage}
                onClick={() => set({ page: String(page + 1) })}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      <QuestionEditDialog
        question={editing}
        onClose={() => setEditing(null)}
        onSaved={(change) => {
          apply(change);
          setEditing(null);
          announce('saved', change);
        }}
      />
      {action.dialog}
    </div>
  );
}
