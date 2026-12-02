import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DIFFICULTIES, type DocItem, type DocPrompt, type InputKind, type PromptKind } from '@/types/lamma';
import { useEditor } from './editor-context';
import { INPUT_LABEL, ITEM_KINDS, MEDIA_PROMPTS, PROMPT_KINDS } from './formats';
import { duplicateItem, moveItem, removeItem, setItemKind, updateItem } from './doc-ops';
import { InputEditor } from './InputEditor';
import { MediaPicker } from './MediaPicker';
import { Check, Field, NativeSelect } from './fields';

/** The question side: text, a picture / sound / video, or emoji. */
export function PromptEditor({
  prompt,
  onChange,
  kinds = PROMPT_KINDS.map((k) => k.kind),
  label = 'Question',
}: {
  prompt: DocPrompt;
  onChange: (prompt: DocPrompt) => void;
  kinds?: PromptKind[];
  label?: string;
}) {
  const { readOnly } = useEditor();
  const media = MEDIA_PROMPTS.has(prompt.kind);
  const setKind = (kind: PromptKind) => {
    const next: DocPrompt = { kind, text: prompt.text ?? '' };
    if (MEDIA_PROMPTS.has(kind) && prompt.mediaId && kind === prompt.kind) next.mediaId = prompt.mediaId;
    onChange(next);
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        {kinds.length > 1 && (
          <Field label="Shown as" className="w-36">
            {(id) => (
              <NativeSelect id={id} value={prompt.kind} disabled={readOnly} onChange={(v) => setKind(v as PromptKind)}>
                {PROMPT_KINDS.filter((k) => kinds.includes(k.kind)).map((k) => (
                  <option key={k.kind} value={k.kind}>
                    {k.label}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
        )}
        {media && (
          <MediaPicker
            kind={prompt.kind as 'image' | 'audio' | 'video'}
            value={prompt.mediaId}
            allowClear={false}
            onChange={(mediaId) => onChange({ ...prompt, mediaId })}
          />
        )}
      </div>
      <Field label={media ? `${label} text (optional)` : prompt.kind === 'emoji' ? 'Emoji' : label}>
        {(id) =>
          prompt.kind === 'emoji' ? (
            <Input id={id} value={prompt.text ?? ''} disabled={readOnly} maxLength={500} className="text-lg" onChange={(e) => onChange({ ...prompt, text: e.target.value })} />
          ) : (
            <Textarea
              id={id}
              dir="auto"
              rows={1}
              value={prompt.text ?? ''}
              disabled={readOnly}
              maxLength={500}
              className="min-h-9"
              onChange={(e) => onChange({ ...prompt, text: e.target.value })}
            />
          )
        }
      </Field>
    </div>
  );
}

/** Hint, explanation, difficulty, bonus and group: the parts every format shares. */
export function ItemExtras({ item, onChange }: { item: DocItem; onChange: (item: DocItem) => void }) {
  const { readOnly } = useEditor();
  const set = <K extends keyof DocItem>(key: K, value: DocItem[K] | undefined) => {
    const next = { ...item };
    if (value === undefined || value === '' || value === false) delete next[key];
    else next[key] = value;
    onChange(next);
  };
  return (
    <div className="grid gap-2 md:grid-cols-2">
      <Field label="Hint">
        {(id) => <Input id={id} dir="auto" value={item.hint ?? ''} maxLength={200} disabled={readOnly} onChange={(e) => set('hint', e.target.value)} />}
      </Field>
      <Field label="Group" hint="Groups questions under a heading in long lists.">
        {(id) => <Input id={id} dir="auto" value={item.group ?? ''} maxLength={60} disabled={readOnly} onChange={(e) => set('group', e.target.value)} />}
      </Field>
      <Field label="Explanation" className="md:col-span-2" hint="Shown after the answer is revealed.">
        {(id) => (
          <Textarea id={id} dir="auto" rows={2} value={item.explanation ?? ''} maxLength={500} disabled={readOnly} onChange={(e) => set('explanation', e.target.value)} />
        )}
      </Field>
      <Field label="Difficulty">
        {(id) => (
          <NativeSelect id={id} value={item.difficulty ?? ''} disabled={readOnly} onChange={(v) => set('difficulty', (v || undefined) as DocItem['difficulty'])}>
            <option value="">Quiz default</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d.toLowerCase()}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <div className="flex items-end pb-1">
        <Check
          checked={!!item.extra}
          disabled={readOnly}
          onChange={(v) => set('extra', v)}
          label="Bonus question"
          hint="Not counted in the total."
        />
      </div>
    </div>
  );
}

/** A collapsible card for one question with its move / copy / delete buttons. */
export function ItemCard({
  index,
  count,
  itemId,
  summary,
  children,
  defaultOpen = false,
  canRemove = true,
}: {
  index: number;
  count: number;
  itemId: string;
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  canRemove?: boolean;
}) {
  const { update, readOnly } = useEditor();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="gap-0 p-0">
      <div className="flex items-center gap-2 px-3 py-2">
        <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-start" onClick={() => setOpen((o) => !o)}>
          {open ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
          <span className="w-6 shrink-0 text-xs tabular-nums text-muted-foreground">{index + 1}</span>
          <span className="min-w-0 flex-1 truncate text-sm" dir="auto">
            {summary}
          </span>
        </button>
        {!readOnly && (
          <div className="flex shrink-0 items-center">
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Move up" disabled={index === 0} onClick={() => update((d) => moveItem(d, index, index - 1))}>
              <ArrowUp />
            </Button>
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Move down" disabled={index === count - 1} onClick={() => update((d) => moveItem(d, index, index + 1))}>
              <ArrowDown />
            </Button>
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Duplicate" onClick={() => update((d) => duplicateItem(d, itemId))}>
              <Copy />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label="Delete"
              disabled={!canRemove}
              onClick={() => update((d) => removeItem(d, itemId))}
            >
              <Trash2 />
            </Button>
          </div>
        )}
      </div>
      {open && <div className="space-y-3 border-t border-border px-3 py-3">{children}</div>}
    </Card>
  );
}

/**
 * A whole question for the list formats (Classic, Multiple choice, Slideshow,
 * Picture box): its answer shape, prompt, answer and extras.
 */
export function ItemEditor({
  item,
  children,
  promptKinds,
}: {
  item: DocItem;
  /** Format-specific fields (an item picture, a column value) under the prompt. */
  children?: ReactNode;
  promptKinds?: PromptKind[];
}) {
  const { doc, update, readOnly } = useEditor();
  const kinds = ITEM_KINDS[doc.format];
  const onChange = (next: DocItem) => update((d) => updateItem(d, item.id, () => next));
  return (
    <div className="space-y-3">
      {kinds.length > 1 && (
        <Field label="Answer type" className="w-52">
          {(id) => (
            <NativeSelect id={id} value={item.input.kind} disabled={readOnly} onChange={(v) => update((d) => setItemKind(d, item.id, v as InputKind))}>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {INPUT_LABEL[k]}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      )}
      <PromptEditor prompt={item.prompt} kinds={promptKinds} onChange={(prompt) => onChange({ ...item, prompt })} />
      {children}
      <InputEditor item={item} onChange={onChange} />
      <details className="rounded-md border border-border px-3 py-2">
        <summary className="cursor-pointer text-xs font-medium text-muted-foreground">Hint, explanation, difficulty</summary>
        <div className="pt-3">
          <ItemExtras item={item} onChange={onChange} />
        </div>
      </details>
    </div>
  );
}
