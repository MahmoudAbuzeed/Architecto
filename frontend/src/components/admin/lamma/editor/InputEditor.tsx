import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { DocInput, DocItem } from '@/types/lamma';
import { useEditor } from './editor-context';
import { takenIds, newId } from './ids';
import { AnswerEditor } from './AnswerEditor';
import { MediaPicker } from './MediaPicker';
import { Field, NumberInput } from './fields';

/** The answer side of one question, by input kind. */
export function InputEditor({
  item,
  onChange,
}: {
  item: DocItem;
  onChange: (item: DocItem) => void;
}) {
  const { doc, readOnly } = useEditor();
  const input = item.input;
  const setInput = (patch: Partial<DocInput>) => onChange({ ...item, input: { ...input, ...patch } });

  switch (input.kind) {
    case 'typed':
    case 'handwriting':
    case 'voice':
      return (
        <AnswerEditor
          itemId={item.id}
          answer={item.answer}
          onChange={(answer) => onChange({ ...item, answer })}
        />
      );

    case 'mcq': {
      const options = input.options ?? [];
      return (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Choices (mark the right one)</div>
          {options.map((o, k) => (
            <div key={o.id} className="flex flex-wrap items-center gap-2">
              <input
                type="radio"
                name={`correct-${item.id}`}
                aria-label={`Choice ${k + 1} is right`}
                className="h-4 w-4 accent-primary"
                checked={input.correctOptionId === o.id}
                disabled={readOnly}
                onChange={() => setInput({ correctOptionId: o.id })}
              />
              <Input
                dir="auto"
                className="h-8 flex-1 min-w-40"
                value={o.text ?? ''}
                placeholder={`Choice ${k + 1}`}
                disabled={readOnly}
                maxLength={200}
                onChange={(e) =>
                  setInput({ options: options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)) })
                }
              />
              <MediaPicker
                kind="image"
                value={o.mediaId}
                label={`Picture for choice ${k + 1}`}
                onChange={(mediaId) =>
                  setInput({
                    options: options.map((x) => {
                      if (x.id !== o.id) return x;
                      const next = { ...x, text: x.text ?? '' };
                      if (mediaId) next.mediaId = mediaId;
                      else delete next.mediaId;
                      return next;
                    }),
                  })
                }
              />
              {!readOnly && (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Remove choice ${k + 1}`}
                  disabled={options.length <= 2}
                  onClick={() => {
                    const rest = options.filter((x) => x.id !== o.id);
                    setInput({
                      options: rest,
                      correctOptionId: input.correctOptionId === o.id ? rest[0]?.id : input.correctOptionId,
                    });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
          {!readOnly && options.length < 8 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setInput({ options: [...options, { id: newId(`${item.id}o`, takenIds(doc)), text: '' }] })}
            >
              <Plus className="h-3.5 w-3.5" /> Add a choice
            </Button>
          )}
        </div>
      );
    }

    case 'true_false':
      return (
        <div className="flex items-center gap-4 text-sm">
          <span className="text-xs font-medium text-muted-foreground">The statement is</span>
          {[true, false].map((v) => (
            <label key={String(v)} className="inline-flex items-center gap-1.5">
              <input
                type="radio"
                name={`tf-${item.id}`}
                className="h-4 w-4 accent-primary"
                checked={input.correct === v}
                disabled={readOnly}
                onChange={() => setInput({ correct: v })}
              />
              {v ? 'True' : 'False'}
            </label>
          ))}
        </div>
      );

    case 'slider': {
      const range = input.range ?? { min: 0, max: 100 };
      const tol = input.tolerance ?? {};
      return (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Field label="From">{(id) => <NumberInput id={id} value={range.min} onChange={(v) => setInput({ range: { ...range, min: v ?? 0 } })} />}</Field>
          <Field label="To">{(id) => <NumberInput id={id} value={range.max} onChange={(v) => setInput({ range: { ...range, max: v ?? 0 } })} />}</Field>
          <Field label="Step">
            {(id) => (
              <NumberInput
                id={id}
                value={range.step}
                min={0}
                step="any"
                onChange={(v) => {
                  const next = { ...range };
                  if (v && v > 0) next.step = v;
                  else delete next.step;
                  setInput({ range: next });
                }}
              />
            )}
          </Field>
          <Field label="Unit">
            {(id) => (
              <Input
                id={id}
                dir="auto"
                value={range.unit ?? ''}
                maxLength={20}
                onChange={(e) => {
                  const next = { ...range };
                  if (e.target.value) next.unit = e.target.value;
                  else delete next.unit;
                  setInput({ range: next });
                }}
              />
            )}
          </Field>
          <Field label="Right number">{(id) => <NumberInput id={id} value={input.correctValue} step="any" onChange={(v) => setInput({ correctValue: v })} />}</Field>
          <Field label="Off by at most" hint="In the slider's unit.">
            {(id) => (
              <NumberInput
                id={id}
                value={tol.abs}
                min={0}
                step="any"
                onChange={(v) => setInput({ tolerance: v === undefined ? { ...tol, abs: undefined } : { abs: v } })}
              />
            )}
          </Field>
          <Field label="…or within %" hint="Used when no amount is set.">
            {(id) => (
              <NumberInput
                id={id}
                value={tol.pct}
                min={0}
                max={100}
                step="any"
                onChange={(v) => setInput({ tolerance: v === undefined ? { ...tol, pct: undefined } : { pct: v } })}
              />
            )}
          </Field>
        </div>
      );
    }

    case 'emoji': {
      const options = input.emojiOptions ?? [];
      return (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Emoji choices (mark the right one)</div>
          <div className="flex flex-wrap gap-2">
            {options.map((e, k) => (
              <div key={k} className="flex items-center gap-1">
                <input
                  type="radio"
                  name={`emoji-${item.id}`}
                  aria-label={`Emoji ${k + 1} is right`}
                  className="h-4 w-4 accent-primary"
                  checked={input.correctEmoji === e && e !== ''}
                  disabled={readOnly}
                  onChange={() => setInput({ correctEmoji: e })}
                />
                <Input
                  className="h-8 w-16 text-center text-lg"
                  value={e}
                  maxLength={8}
                  disabled={readOnly}
                  onChange={(ev) => {
                    const next = [...options];
                    next[k] = ev.target.value;
                    setInput({
                      emojiOptions: next,
                      correctEmoji: input.correctEmoji === e ? ev.target.value : input.correctEmoji,
                    });
                  }}
                />
                {!readOnly && options.length > 2 && (
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    aria-label={`Remove emoji ${k + 1}`}
                    onClick={() => setInput({ emojiOptions: options.filter((_, i) => i !== k) })}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            ))}
            {!readOnly && options.length < 8 && (
              <Button type="button" size="sm" variant="outline" onClick={() => setInput({ emojiOptions: [...options, '🙂'] })}>
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            )}
          </div>
        </div>
      );
    }

    case 'point_map': {
      const point = input.correctPoint ?? { lat: 0, lng: 0 };
      return (
        <div className="grid grid-cols-3 gap-2">
          <Field label="Latitude">{(id) => <NumberInput id={id} value={point.lat} min={-90} max={90} step="any" onChange={(v) => setInput({ correctPoint: { ...point, lat: v ?? 0 } })} />}</Field>
          <Field label="Longitude">{(id) => <NumberInput id={id} value={point.lng} min={-180} max={180} step="any" onChange={(v) => setInput({ correctPoint: { ...point, lng: v ?? 0 } })} />}</Field>
          <Field label="Within km">
            {(id) => (
              <NumberInput
                id={id}
                value={input.tolerance?.km}
                min={0}
                step="any"
                onChange={(v) => setInput({ tolerance: v === undefined ? {} : { km: v } })}
              />
            )}
          </Field>
        </div>
      );
    }

    default:
      return null;
  }
}
