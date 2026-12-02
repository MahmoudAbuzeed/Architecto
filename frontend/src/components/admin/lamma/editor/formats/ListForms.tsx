import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { DocItem, QuizDoc } from '@/types/lamma';
import { useEditor } from '../editor-context';
import { addItem, updateItem } from '../doc-ops';
import { itemSummary } from '../formats';
import { ItemCard, ItemEditor } from '../ItemEditor';
import { Check, SectionTitle } from '../fields';
import { ImportBox } from './ImportBox';

const COLUMN_KEY = /^[a-z][a-z0-9_]{0,30}$/;

function AddQuestion({ label = 'Add a question' }: { label?: string }) {
  const { update, readOnly } = useEditor();
  if (readOnly) return null;
  return (
    <Button type="button" size="sm" onClick={() => update(addItem)}>
      <Plus className="h-3.5 w-3.5" /> {label}
    </Button>
  );
}

/** Extra columns of a Classic list (shown beside each prompt, e.g. a hint or a year). */
function ColumnsEditor() {
  const { doc, update, readOnly } = useEditor();
  const columns = doc.columns ?? [];
  const setColumns = (next: NonNullable<typeof doc.columns>) =>
    update((d) => {
      const out: QuizDoc = { ...d, columns: next };
      if (!next.length) delete out.columns;
      return out;
    });
  const nextKey = () => {
    for (let n = columns.length + 1; ; n++) {
      const key = `col${n}`;
      if (!columns.some((c) => c.key === key)) return key;
    }
  };
  return (
    <Card className="gap-3 p-4">
      <SectionTitle
        actions={
          !readOnly &&
          columns.length < 6 && (
            <Button type="button" size="sm" variant="outline" onClick={() => setColumns([...columns, { key: nextKey(), label: '' }])}>
              <Plus className="h-3.5 w-3.5" /> Add a column
            </Button>
          )
        }
      >
        Extra columns
      </SectionTitle>
      {columns.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Optional facts shown next to each question in the list (up to 6), like a hint or a year.
        </p>
      )}
      {columns.map((c, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          <Input
            aria-label="Column key"
            className={`h-8 w-32 font-mono text-xs ${COLUMN_KEY.test(c.key) ? '' : 'border-destructive'}`}
            value={c.key}
            disabled={readOnly}
            onChange={(e) => {
              const key = e.target.value.toLowerCase();
              update((d) => ({
                ...d,
                columns: columns.map((x, k) => (k === i ? { ...x, key } : x)),
                items: d.items.map((item) => {
                  if (!item.columns || !(c.key in item.columns)) return item;
                  const { [c.key]: value, ...rest } = item.columns;
                  return { ...item, columns: { ...rest, [key]: value } };
                }),
              }));
            }}
          />
          <Input
            aria-label="Column label"
            dir="auto"
            className="h-8 flex-1 min-w-40"
            placeholder="Label players see"
            maxLength={60}
            value={c.label}
            disabled={readOnly}
            onChange={(e) => setColumns(columns.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))}
          />
          <Check
            checked={!!c.hidden}
            disabled={readOnly}
            onChange={(hidden) => setColumns(columns.map((x, k) => (k === i ? { ...x, hidden: hidden || undefined } : x)))}
            label="Hidden until answered"
          />
          {!readOnly && (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Remove the column"
              onClick={() =>
                update((d) => ({
                  ...d,
                  ...(columns.length > 1 ? { columns: columns.filter((_, k) => k !== i) } : { columns: undefined }),
                  items: d.items.map((item) => {
                    if (!item.columns) return item;
                    const { [c.key]: _drop, ...rest } = item.columns;
                    void _drop;
                    return Object.keys(rest).length ? { ...item, columns: rest } : { ...item, columns: undefined };
                  }),
                }))
              }
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ))}
    </Card>
  );
}

function ColumnValues({ item }: { item: DocItem }) {
  const { doc, update, readOnly } = useEditor();
  const columns = doc.columns ?? [];
  if (!columns.length) return null;
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {columns.map((c) => (
        <label key={c.key} className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">{c.label || c.key}</span>
          <Input
            dir="auto"
            maxLength={200}
            value={item.columns?.[c.key] ?? ''}
            disabled={readOnly}
            onChange={(e) =>
              update((d) =>
                updateItem(d, item.id, (i) => {
                  const next = { ...(i.columns ?? {}) };
                  if (e.target.value) next[c.key] = e.target.value;
                  else delete next[c.key];
                  return { ...i, columns: Object.keys(next).length ? next : undefined };
                }),
              )
            }
          />
        </label>
      ))}
    </div>
  );
}

/** CLASSIC: rows of question and typed answer (or a choice, true/false, number, emoji). */
export function ClassicForm() {
  const { doc } = useEditor();
  return (
    <div className="space-y-4">
      <ColumnsEditor />
      <div className="space-y-2">
        {doc.items.map((item, i) => (
          <ItemCard
            key={item.id}
            index={i}
            count={doc.items.length}
            itemId={item.id}
            defaultOpen={doc.items.length <= 3}
            summary={
              <>
                {itemSummary(item)}
                {item.answer?.canonical && <span className="text-muted-foreground"> → {item.answer.canonical}</span>}
              </>
            }
          >
            <ItemEditor item={item}>
              <ColumnValues item={item} />
            </ItemEditor>
          </ItemCard>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <AddQuestion />
        <ImportBox format="CLASSIC" />
      </div>
    </div>
  );
}

/** MULTIPLE_CHOICE: each question with its choices, or a true/false statement. */
export function ChoiceForm() {
  const { doc } = useEditor();
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {doc.items.map((item, i) => {
          const right = item.input.options?.find((o) => o.id === item.input.correctOptionId);
          return (
            <ItemCard
              key={item.id}
              index={i}
              count={doc.items.length}
              itemId={item.id}
              defaultOpen={doc.items.length <= 3}
              summary={
                <>
                  {itemSummary(item)}
                  {right?.text && <span className="text-muted-foreground"> → {right.text}</span>}
                  {item.input.kind === 'true_false' && (
                    <span className="text-muted-foreground"> → {item.input.correct ? 'true' : 'false'}</span>
                  )}
                </>
              }
            >
              <ItemEditor item={item} />
            </ItemCard>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <AddQuestion />
        <ImportBox format="MULTIPLE_CHOICE" />
      </div>
    </div>
  );
}

export { AddQuestion };
