import { useState } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { DocAnswer } from '@/types/lamma';
import { useEditor } from './editor-context';
import { Field } from './fields';

/** A typed answer: what counts as right, other accepted spellings, what is shown. */
export function AnswerEditor({
  itemId,
  answer,
  onChange,
  compact = false,
}: {
  itemId: string;
  answer: DocAnswer | undefined;
  onChange: (answer: DocAnswer) => void;
  compact?: boolean;
}) {
  const { lang, readOnly } = useEditor();
  const value: DocAnswer = answer ?? { canonical: '', aliases: [] };
  const aliases = value.aliases ?? [];
  const [draft, setDraft] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const addAlias = (text: string) => {
    const t = text.trim();
    if (!t || aliases.includes(t) || t === value.canonical) return;
    onChange({ ...value, aliases: [...aliases, t] });
  };

  const suggest = async () => {
    if (!value.canonical.trim()) return;
    setBusy(true);
    try {
      const res = await lammaQuizService.aliases({
        lang,
        items: [{ id: itemId, canonical: value.canonical, aliases }],
      });
      setSuggestions(res.items[0]?.suggestions.map((s) => s.text) ?? []);
    } catch {
      setSuggestions([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className={compact ? 'grid gap-2' : 'grid gap-2 md:grid-cols-2'}>
        <Field label="Answer">
          {(id) => (
            <Input
              id={id}
              dir="auto"
              value={value.canonical}
              disabled={readOnly}
              maxLength={200}
              onChange={(e) => onChange({ ...value, canonical: e.target.value })}
            />
          )}
        </Field>
        {!compact && (
          <Field label="Shown as (optional)" hint="What players see after answering, if not the answer itself.">
            {(id) => (
              <Input
                id={id}
                dir="auto"
                value={value.display ?? ''}
                disabled={readOnly}
                onChange={(e) => {
                  const display = e.target.value;
                  const next = { ...value };
                  if (display) next.display = display;
                  else delete next.display;
                  onChange(next);
                }}
              />
            )}
          </Field>
        )}
      </div>
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-muted-foreground">Also accepted</div>
        <div className="flex flex-wrap items-center gap-1.5">
          {aliases.map((a) => (
            <span key={a} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs" dir="auto">
              {a}
              {!readOnly && (
                <button
                  type="button"
                  aria-label={`Remove ${a}`}
                  onClick={() => onChange({ ...value, aliases: aliases.filter((x) => x !== a) })}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
          {!readOnly && (
            <>
              <Input
                dir="auto"
                value={draft}
                placeholder="Add a spelling"
                className="h-7 w-36 text-xs"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAlias(draft);
                    setDraft('');
                  }
                }}
              />
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => {
                  addAlias(draft);
                  setDraft('');
                }}
                aria-label="Add the spelling"
              >
                <Plus />
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => void suggest()}
                disabled={busy || !value.canonical.trim()}
              >
                {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
                Suggest spellings
              </Button>
            </>
          )}
        </div>
        {suggestions.length > 0 && !readOnly && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">Suggestions:</span>
            {suggestions
              .filter((s) => !aliases.includes(s))
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  dir="auto"
                  onClick={() => addAlias(s)}
                  className="rounded-full border border-dashed border-border px-2 py-0.5 hover:bg-muted"
                >
                  + {s}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
