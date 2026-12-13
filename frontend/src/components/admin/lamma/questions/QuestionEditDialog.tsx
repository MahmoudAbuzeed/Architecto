import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { DIFFICULTIES, type CatalogQuestion, type DocItem, type QuestionChange } from '@/types/lamma';
import { lammaQuestionService } from '@/services/lamma/question.service';
import { Check, Field, NativeSelect } from '../editor/fields';
import { coverUrl } from '../format';
import {
  formKind,
  formProblems,
  fromForm,
  parseItemJson,
  refusalOf,
  toForm,
  type FormKind,
  type QuestionForm,
  type Refusal,
} from './question-form';

const DIFFICULTY_LABEL: Record<string, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
  EXPERT: 'Expert',
};

/**
 * Rewrites one catalogue question. The form covers multiple choice, true or
 * false and typed answers; any other question is edited as JSON. Lamma checks
 * the result as the catalogue seed does and answers what is wrong, shown here.
 */
export function QuestionEditDialog({
  question,
  onClose,
  onSaved,
}: {
  question: CatalogQuestion | null;
  onClose: () => void;
  onSaved: (change: QuestionChange) => void;
}) {
  if (!question) return null;
  // A new question starts a new form.
  return (
    <EditForm
      key={`${question.quizId}/${question.item.id}`}
      question={question}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function EditForm({
  question,
  onClose,
  onSaved,
}: {
  question: CatalogQuestion;
  onClose: () => void;
  onSaved: (change: QuestionChange) => void;
}) {
  const item = question.item;
  const [kind] = useState<FormKind>(() => formKind(item));
  const [form, setForm] = useState<QuestionForm>(() => toForm(item));
  const [asJson, setAsJson] = useState(() => formKind(item) === 'json');
  const [json, setJson] = useState(() => JSON.stringify(item, null, 2));
  const [reason, setReason] = useState('');
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (patch: Partial<QuestionForm>) => {
    setForm({ ...form, ...patch });
    setRefusal(null);
  };
  const problems = asJson ? [] : formProblems(item, kind, form);
  const picture = question.pictures.find((p) => p.id === item.prompt?.mediaId);

  const toggleJson = (on: boolean) => {
    if (on) setJson(JSON.stringify(fromForm(item, kind, form), null, 2));
    else {
      const parsed = parseItemJson(json, item.id);
      if ('item' in parsed) setForm(toForm(parsed.item));
    }
    setAsJson(on);
    setRefusal(null);
  };

  const save = async (keep = false) => {
    let next: DocItem;
    if (asJson) {
      const parsed = parseItemJson(json, item.id);
      if ('error' in parsed) {
        setRefusal({ kind: 'other', message: parsed.error });
        return;
      }
      next = parsed.item;
    } else next = fromForm(item, kind, form);
    setBusy(true);
    setRefusal(null);
    try {
      const change = await lammaQuestionService.edit(question.quizId, item.id, {
        item: next,
        reason: reason.trim() || undefined,
        keep: keep || undefined,
      });
      onSaved(change);
    } catch (error) {
      setRefusal(refusalOf(error));
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit question</DialogTitle>
          <DialogDescription asChild>
            <div>
              <bdi>{question.quizTitle}</bdi> · <span className="font-mono text-xs">{item.id}</span>
              <div className="mt-1">
                Players get the new version as soon as you save; it stays through every deploy.
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        {picture && (
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <img
              src={coverUrl(picture.assetId)}
              alt=""
              className="h-20 w-28 rounded border border-border object-cover"
            />
            The picture stays as it is: edit the words and choices.
          </div>
        )}

        {kind !== 'json' && (
          <Check
            checked={asJson}
            onChange={toggleJson}
            label="Edit as JSON"
            hint="Every field of the question; its id and pictures cannot change."
          />
        )}

        {asJson ? (
          <Field label="Question (JSON)">
            {(id) => (
              <Textarea
                id={id}
                dir="ltr"
                className="font-mono text-xs min-h-[320px]"
                value={json}
                onChange={(e) => {
                  setJson(e.target.value);
                  setRefusal(null);
                }}
              />
            )}
          </Field>
        ) : (
          <div className="space-y-4">
            <Field label={picture ? 'Question text (optional)' : 'Question'}>
              {(id) => (
                <Textarea
                  id={id}
                  dir="auto"
                  rows={2}
                  value={form.prompt}
                  onChange={(e) => set({ prompt: e.target.value })}
                />
              )}
            </Field>

            {kind === 'mcq' && (
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium text-muted-foreground mb-1">
                  Choices: mark the right one
                </legend>
                {form.options.map((option, i) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correct-choice"
                      className="h-4 w-4 accent-primary"
                      aria-label={`Choice ${i + 1} is right`}
                      checked={form.correctOptionId === option.id}
                      onChange={() => set({ correctOptionId: option.id })}
                    />
                    <Input
                      dir="auto"
                      aria-label={`Choice ${i + 1}`}
                      value={option.text}
                      onChange={(e) =>
                        set({
                          options: form.options.map((o) =>
                            o.id === option.id ? { ...o, text: e.target.value } : o,
                          ),
                        })
                      }
                    />
                  </div>
                ))}
              </fieldset>
            )}

            {kind === 'true_false' && (
              <Field label="The statement is">
                {(id) => (
                  <NativeSelect
                    id={id}
                    value={form.correct ? 'true' : 'false'}
                    onChange={(v) => set({ correct: v === 'true' })}
                  >
                    <option value="true">True</option>
                    <option value="false">False</option>
                  </NativeSelect>
                )}
              </Field>
            )}

            {kind === 'typed' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Answer">
                  {(id) => (
                    <Input id={id} dir="auto" value={form.answer} onChange={(e) => set({ answer: e.target.value })} />
                  )}
                </Field>
                <Field label="Also accepted" hint="One per line.">
                  {(id) => (
                    <Textarea
                      id={id}
                      dir="auto"
                      rows={3}
                      value={form.aliases}
                      onChange={(e) => set({ aliases: e.target.value })}
                    />
                  )}
                </Field>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Level">
                {(id) => (
                  <NativeSelect
                    id={id}
                    value={form.difficulty}
                    onChange={(v) => set({ difficulty: v as QuestionForm['difficulty'] })}
                  >
                    {!question.bank && <option value="">The quiz’s level</option>}
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {DIFFICULTY_LABEL[d]}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
              <Field label="Hint (optional)" className="sm:col-span-2">
                {(id) => <Input id={id} dir="auto" value={form.hint} onChange={(e) => set({ hint: e.target.value })} />}
              </Field>
            </div>
            <Field label="Explanation (optional)" hint="Shown after the answer.">
              {(id) => (
                <Textarea
                  id={id}
                  dir="auto"
                  rows={2}
                  value={form.explanation}
                  onChange={(e) => set({ explanation: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}

        <Field label="Why (optional)" hint="Kept in the audit log.">
          {(id) => (
            <Input id={id} dir="auto" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
          )}
        </Field>

        {problems.length > 0 && (
          <ul className="text-sm text-muted-foreground list-disc ps-5">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        {refusal && <RefusalPanel refusal={refusal} />}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          {refusal?.kind === 'reading' ? (
            <Button onClick={() => save(true)} disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              I read it: keep and save
            </Button>
          ) : (
            <Button onClick={() => save()} disabled={busy || problems.length > 0}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Save and publish
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RefusalPanel({ refusal }: { refusal: Refusal }) {
  const tone =
    refusal.kind === 'reading'
      ? 'border-amber-500/40 bg-amber-500/5'
      : 'border-destructive/40 bg-destructive/5';
  return (
    <div className={`rounded-md border p-3 text-sm space-y-2 ${tone}`} role="alert">
      <div className="flex items-start gap-2 font-medium">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
        <span>
          {refusal.kind === 'reading'
            ? 'These words need a reader’s judgement (Lamma’s content rules). If they are fine here, keep them.'
            : refusal.kind === 'policy'
              ? 'Lamma’s content rules refuse this.'
              : refusal.kind === 'invalid'
                ? 'The quiz would no longer pass the catalogue’s checks:'
                : refusal.message}
        </span>
      </div>
      {(refusal.kind === 'reading' || refusal.kind === 'policy') && (
        <ul className="list-disc ps-5 space-y-1">
          {refusal.violations.map((v, i) => (
            <li key={i}>
              {v.term && <bdi className="font-medium">«{v.term}»</bdi>}{' '}
              <span className="text-muted-foreground">{v.message}</span>
            </li>
          ))}
        </ul>
      )}
      {refusal.kind === 'invalid' && (
        <ul className="list-disc ps-5 space-y-1 font-mono text-xs">
          {refusal.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
