import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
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
import { TRANSFER_MAX, type QuestionRef, type TransferMode, type TransferResult } from '@/types/lamma';
import { Field } from '../editor/fields';
import { formatLabel } from '../format';
import { SourceChip, Spinner } from '../ui';
import { refusalOf, type Refusal } from '../questions/question-form';
import { RefusalPanel } from '../questions/RefusalPanel';
import { loadOwnPacks } from './own-packs';
import { packChoices } from './transfer';

export interface TransferQuestion extends QuestionRef {
  /** What the admin reads in the list: the question's words. */
  text: string;
}

const keyOf = (q: QuestionRef) => `${q.quizId}/${q.itemId}`;

/**
 * Sends questions to another of Lamma's packs, as a copy or a move. With
 * `choose` the admin first ticks which of [questions] go; otherwise all do.
 * `before` runs first (the pack editor saves its draft there) and stops the
 * transfer when it answers false.
 */
export function TransferDialog({
  questions,
  choose = false,
  before,
  onClose,
  onDone,
}: {
  questions: TransferQuestion[];
  choose?: boolean;
  before?: () => Promise<boolean>;
  onClose: () => void;
  onDone: (result: TransferResult) => void;
}) {
  const packs = useAsyncData((signal) => loadOwnPacks(signal), [], { cacheKey: lammaKey('own-packs') });
  const [picked, setPicked] = useState<Set<string>>(() => new Set(choose ? [] : questions.map(keyOf)));
  const [mode, setMode] = useState<TransferMode>('copy');
  const [toQuizId, setToQuizId] = useState('');
  const [words, setWords] = useState('');
  const [reason, setReason] = useState('');
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [busy, setBusy] = useState(false);

  const going = questions.filter((q) => picked.has(keyOf(q)));
  const sources = useMemo(() => [...new Set(questions.map((q) => q.quizId))], [questions]);
  const all = packs.data ?? [];
  const choices = packChoices(all, sources, words);
  const to = all.find((p) => p.id === toQuizId);
  const tooMany = going.length > TRANSFER_MAX;
  const verb = mode === 'move' ? 'Move' : 'Copy';
  const count = `${going.length} question${going.length === 1 ? '' : 's'}`;

  const touch = () => setRefusal(null);
  const toggle = (q: QuestionRef, on: boolean) => {
    const next = new Set(picked);
    if (on) next.add(keyOf(q));
    else next.delete(keyOf(q));
    setPicked(next);
    touch();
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
      const result = await lammaQuestionService.transfer({
        toQuizId,
        mode,
        questions: going.map(({ quizId, itemId }) => ({ quizId, itemId })),
        reason: reason.trim() || undefined,
        keep: keep || undefined,
      });
      onDone(result);
    } catch (error) {
      setRefusal(refusalOf(error));
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send to another pack</DialogTitle>
          <DialogDescription>
            A copy leaves the questions where they are too. A move takes them out of their pack.
          </DialogDescription>
        </DialogHeader>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-medium text-muted-foreground mb-1">
            {choose ? `Questions (${going.length} of ${questions.length} chosen)` : `Questions (${questions.length})`}
          </legend>
          <ul className="max-h-40 overflow-y-auto rounded-md border border-border divide-y divide-border text-sm">
            {questions.map((q) => (
              <li key={keyOf(q)} className="flex items-start gap-2 px-3 py-1.5">
                {choose && (
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-primary"
                    aria-label={`Send ${q.text}`}
                    checked={picked.has(keyOf(q))}
                    onChange={(e) => toggle(q, e.target.checked)}
                  />
                )}
                <span dir="auto" className="min-w-0 flex-1 truncate">
                  {q.text}
                </span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">{q.itemId}</span>
              </li>
            ))}
          </ul>
          {tooMany && (
            <p className="text-xs text-destructive">At most {TRANSFER_MAX} questions go at a time.</p>
          )}
        </fieldset>

        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="sr-only">Copy or move</legend>
          {(['copy', 'move'] as const).map((m) => (
            <label key={m} className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="transfer-mode"
                className="h-4 w-4 accent-primary"
                checked={mode === m}
                onChange={() => {
                  setMode(m);
                  touch();
                }}
              />
              {m === 'copy' ? 'Copy: they stay in their pack too' : 'Move: they leave their pack'}
            </label>
          ))}
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-medium text-muted-foreground mb-1">To</legend>
          <Input
            value={words}
            onChange={(e) => setWords(e.target.value)}
            placeholder="Search Lamma’s packs"
            aria-label="Search packs"
            dir="auto"
          />
          {packs.isLoading && !packs.data ? (
            <Spinner />
          ) : (
            <ul className="max-h-56 overflow-y-auto rounded-md border border-border divide-y divide-border text-sm">
              {choices.length === 0 && (
                <li className="px-3 py-4 text-center text-muted-foreground">
                  {packs.error ? 'Could not load the packs.' : 'No pack matches.'}
                </li>
              )}
              {choices.map((pack) => (
                <li key={pack.id}>
                  <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 hover:bg-muted/40">
                    <input
                      type="radio"
                      name="transfer-to"
                      className="h-4 w-4 accent-primary"
                      aria-label={pack.title}
                      checked={toQuizId === pack.id}
                      onChange={() => {
                        setToQuizId(pack.id);
                        touch();
                      }}
                    />
                    <span dir="auto" className="min-w-0 flex-1 truncate font-medium">
                      {pack.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatLabel(pack.format)} · {pack.itemCount}
                    </span>
                    <SourceChip source={pack.source} />
                  </label>
                </li>
              ))}
            </ul>
          )}
          {to && (
            <p className="text-xs text-muted-foreground">
              {to.source === 'catalog' ? (
                <>
                  Goes live at once: <bdi>{to.title}</bdi> publishes its next version, and the questions stay
                  through deploys.
                </>
              ) : (
                <>
                  Lands in the draft of <bdi>{to.title}</bdi>: publish it from its editor to reach players.
                </>
              )}
            </p>
          )}
        </fieldset>

        <Field label="Why (optional)" hint="Kept in the audit log.">
          {(id) => (
            <Input id={id} dir="auto" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
          )}
        </Field>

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
            <Button onClick={() => run()} disabled={busy || !to || going.length === 0 || tooMany}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {verb} {count}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
