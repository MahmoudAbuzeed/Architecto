import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAsyncData } from '@/hooks/useAsyncData';
import { lammaKey } from '@/services/lamma/client';
import { lammaQuestionService } from '@/services/lamma/question.service';
import { TRANSFER_MAX, type CatalogQuestion, type TransferMode, type TransferResult } from '@/types/lamma';
import { NativeSelect } from '../editor/fields';
import { Spinner } from '../ui';
import { questionLines, refusalOf, type Refusal } from '../questions/question-form';
import { RefusalPanel } from '../questions/RefusalPanel';
import { loadOwnPacks } from './own-packs';
import { questionLabel } from './transfer';
import type { TransferQuestion } from './TransferDialog';

const keyOf = (q: { quizId: string; item: { id: string } }) => `${q.quizId}/${q.item.id}`;

/**
 * Finds catalogue questions by their words and puts the chosen ones into
 * the pack [toQuizId], as a copy or a move. `before` runs first (the pack
 * editor saves its draft there) and stops everything when it answers false.
 */
export function QuestionPickerDialog({
  toQuizId,
  toTitle,
  before,
  onClose,
  onDone,
}: {
  toQuizId: string;
  toTitle: string;
  before?: () => Promise<boolean>;
  onClose: () => void;
  onDone: (result: TransferResult) => void;
}) {
  const packs = useAsyncData((signal) => loadOwnPacks(signal), [], { cacheKey: lammaKey('own-packs') });
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [quizId, setQuizId] = useState('');
  const [page, setPage] = useState(0);
  const [chosen, setChosen] = useState<Map<string, TransferQuestion>>(() => new Map());
  const [mode, setMode] = useState<TransferMode>('copy');
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(0);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const found = useAsyncData(
    (signal) =>
      lammaQuestionService.search(
        { q: q || undefined, quizId: quizId || undefined, page: page || undefined },
        signal,
      ),
    [q, quizId, page],
  );
  const result = found.data;
  const loading = found.isLoading;
  const failed = found.error !== null;

  const catalogue = useMemo(
    () =>
      (packs.data ?? [])
        .filter((p) => p.source === 'catalog' && p.status !== 'REMOVED' && p.id !== toQuizId)
        .sort((a, b) => a.title.localeCompare(b.title, 'ar')),
    [packs.data, toQuizId],
  );

  const toggle = (question: CatalogQuestion, on: boolean) => {
    const next = new Map(chosen);
    if (on)
      next.set(keyOf(question), {
        quizId: question.quizId,
        itemId: question.item.id,
        text: questionLabel(question.item),
      });
    else next.delete(keyOf(question));
    setChosen(next);
    setRefusal(null);
  };

  const run = async (keep = false) => {
    setBusy(true);
    setRefusal(null);
    try {
      if (before && !(await before())) {
        setRefusal({ kind: 'other', message: 'Save the draft first: fix what the problems list says.' });
        setBusy(false);
        return;
      }
      const done = await lammaQuestionService.transfer({
        toQuizId,
        mode,
        questions: [...chosen.values()].map(({ quizId: from, itemId }) => ({ quizId: from, itemId })),
        keep: keep || undefined,
      });
      onDone(done);
    } catch (error) {
      setRefusal(refusalOf(error));
      setBusy(false);
    }
  };

  const total = result?.total ?? 0;
  const pageSize = result?.pageSize ?? 30;
  const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
  const tooMany = chosen.size > TRANSFER_MAX;
  const verb = mode === 'move' ? 'Move' : 'Copy';
  const count = `${chosen.size} question${chosen.size === 1 ? '' : 's'}`;

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add questions from the catalogue</DialogTitle>
          <DialogDescription asChild>
            <div>
              Into <bdi>{toTitle}</bdi>. They land in its draft: publish it to reach players.
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <Input
            className="min-w-[14rem] flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Words of a question, or its id"
            aria-label="Search questions"
            dir="auto"
          />
          <NativeSelect
            className="w-auto max-w-[16rem]"
            aria-label="Quiz"
            value={quizId}
            onChange={(v) => {
              setQuizId(v);
              setPage(0);
            }}
          >
            <option value="">Every catalogue quiz</option>
            {catalogue.map((quiz) => (
              <option key={quiz.id} value={quiz.id}>
                {quiz.title} ({quiz.itemCount})
              </option>
            ))}
          </NativeSelect>
        </div>

        {loading && !result ? (
          <Spinner />
        ) : failed ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Could not load the questions.</p>
        ) : (
          <div className={loading ? 'opacity-60' : undefined}>
            <ul className="max-h-[22rem] overflow-y-auto rounded-md border border-border divide-y divide-border text-sm">
              {result?.items.length === 0 && (
                <li className="px-3 py-6 text-center text-muted-foreground">No question matches.</li>
              )}
              {result?.items.map((question) => {
                const lines = questionLines(question.item);
                const right = lines.choices.find((c) => c.correct)?.text ?? lines.answer;
                return (
                  <li key={keyOf(question)}>
                    <label className="flex cursor-pointer items-start gap-2 px-3 py-2 hover:bg-muted/40">
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 accent-primary"
                        aria-label={`Add ${questionLabel(question.item)}`}
                        checked={chosen.has(keyOf(question))}
                        onChange={(e) => toggle(question, e.target.checked)}
                      />
                      <span className="min-w-0 flex-1 space-y-0.5">
                        <span dir="auto" className="block">
                          {lines.prompt || <span className="text-muted-foreground">(picture only)</span>}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          <bdi>{question.quizTitle}</bdi>
                          {question.item.difficulty && ` · ${question.item.difficulty.toLowerCase()}`}
                          {right && (
                            <>
                              {' · '}
                              <bdi>{right}</bdi>
                            </>
                          )}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {total > pageSize && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <span className="text-sm text-muted-foreground tabular-nums">
                  Page {page + 1} of {lastPage + 1}
                </span>
                <Button size="sm" variant="outline" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}

        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="sr-only">Copy or move</legend>
          {(['copy', 'move'] as const).map((m) => (
            <label key={m} className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="picker-mode"
                className="h-4 w-4 accent-primary"
                checked={mode === m}
                onChange={() => {
                  setMode(m);
                  setRefusal(null);
                }}
              />
              {m === 'copy' ? 'Copy: they stay in their quiz too' : 'Move: they leave their quiz, at once'}
            </label>
          ))}
        </fieldset>
        {tooMany && <p className="text-xs text-destructive">At most {TRANSFER_MAX} questions go at a time.</p>}

        {refusal && <RefusalPanel refusal={refusal} />}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          {refusal?.kind === 'reading' ? (
            <Button onClick={() => run(true)} disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              I read them: keep and {verb.toLowerCase()}
            </Button>
          ) : (
            <Button onClick={() => run()} disabled={busy || chosen.size === 0 || tooMany}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {verb} {count}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
