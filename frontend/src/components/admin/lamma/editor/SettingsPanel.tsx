import { Card } from '@/components/ui/card';
import type { DocSettings, InputKind } from '@/types/lamma';
import { useEditor } from './editor-context';
import { FORMAT_INPUTS, INPUT_LABEL } from './formats';
import { Check, Field, NativeSelect, NumberInput, SectionTitle } from './fields';

const MATCHING: Array<{ key: keyof NonNullable<DocSettings['typedMatching']>; label: string; hint: string; fallback: boolean }> = [
  { key: 'fuzzy', label: 'Forgive small typos', hint: 'One wrong letter in a longer answer still counts.', fallback: false },
  { key: 'stripArticle', label: 'Ignore "ال" and "the"', hint: 'القاهرة = قاهرة.', fallback: true },
  { key: 'unifyHamza', label: 'Treat أ إ آ ا alike', hint: 'أحمد = احمد.', fallback: true },
  { key: 'foldTaaMarbuta', label: 'Treat ة and ه alike', hint: 'مدرسة = مدرسه.', fallback: true },
  { key: 'foldAlefMaqsura', label: 'Treat ى and ي alike', hint: 'مصطفى = مصطفي.', fallback: true },
];

/** Timer, how players may answer, shuffling and how forgiving typed answers are. */
export function SettingsPanel() {
  const { doc, update, readOnly } = useEditor();
  const s = doc.settings;
  const allowed = FORMAT_INPUTS[doc.format];
  const set = (patch: Partial<DocSettings>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  const used = new Set(doc.items.map((i) => i.input.kind));
  const typedFormat = allowed.includes('typed');

  const toggleInput = (kind: InputKind, on: boolean) => {
    const next = on ? [...s.allowedInputs, kind] : s.allowedInputs.filter((k) => k !== kind);
    if (!next.length) return;
    set({
      allowedInputs: allowed.filter((k) => next.includes(k)),
      defaultInput: next.includes(s.defaultInput) ? s.defaultInput : next[0],
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="gap-4 p-4">
        <SectionTitle>Play</SectionTitle>
        <Field label="Time limit (seconds)" hint="10 to 3600; empty means the mode decides." className="max-w-xs">
          {(id) => (
            <NumberInput
              id={id}
              min={10}
              max={3600}
              value={s.timeLimitSec}
              onChange={(v) => {
                const next = { ...doc.settings };
                if (v === undefined) delete next.timeLimitSec;
                else next.timeLimitSec = Math.round(v);
                update((d) => ({ ...d, settings: next }));
              }}
            />
          )}
        </Field>
        {doc.format === 'CLASSIC' && (
          <Field label="Layout" className="max-w-xs">
            {(id) => (
              <NativeSelect id={id} value={s.layout ?? 'list'} disabled={readOnly} onChange={(v) => set({ layout: v as 'list' | 'paged' })}>
                <option value="list">One list: a typed answer fills whichever row it matches</option>
                <option value="paged">One question at a time</option>
              </NativeSelect>
            )}
          </Field>
        )}
        <Check checked={s.shuffleItems ?? false} disabled={readOnly} onChange={(v) => set({ shuffleItems: v })} label="Shuffle the questions" />
        <Check checked={s.shuffleOptions ?? true} disabled={readOnly} onChange={(v) => set({ shuffleOptions: v })} label="Shuffle the choices" />
        <Check checked={s.showHints ?? true} disabled={readOnly} onChange={(v) => set({ showHints: v })} label="Show hints" />
      </Card>

      <Card className="gap-4 p-4">
        <SectionTitle>Ways to answer</SectionTitle>
        <div className="space-y-2">
          {allowed.map((k) => (
            <Check
              key={k}
              checked={s.allowedInputs.includes(k)}
              disabled={readOnly || (s.allowedInputs.includes(k) && (s.allowedInputs.length === 1 || used.has(k)))}
              onChange={(on) => toggleInput(k, on)}
              label={INPUT_LABEL[k]}
              hint={used.has(k) ? 'A question uses it.' : k === 'handwriting' || k === 'voice' ? 'Players may give typed answers this way.' : undefined}
            />
          ))}
        </div>
        {s.allowedInputs.length > 1 && (
          <Field label="Offered first" className="max-w-xs">
            {(id) => (
              <NativeSelect id={id} value={s.defaultInput} disabled={readOnly} onChange={(v) => set({ defaultInput: v as InputKind })}>
                {s.allowedInputs.map((k) => (
                  <option key={k} value={k}>
                    {INPUT_LABEL[k]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
        )}
      </Card>

      {typedFormat && (
        <Card className="gap-3 p-4 lg:col-span-2">
          <SectionTitle>Typed answers</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {MATCHING.map((m) => (
              <Check
                key={m.key}
                checked={s.typedMatching?.[m.key] ?? m.fallback}
                disabled={readOnly}
                onChange={(v) => set({ typedMatching: { ...s.typedMatching, [m.key]: v } })}
                label={m.label}
                hint={m.hint}
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
