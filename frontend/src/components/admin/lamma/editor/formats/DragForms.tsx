import { GripVertical, Plus, Trash2 } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { DocItem } from '@/types/lamma';
import { useEditor } from '../editor-context';
import { addItem, moveItem, removeBucket, removeItem, updateItem } from '../doc-ops';
import { newId, takenIds } from '../ids';
import { ItemExtras } from '../ItemEditor';
import { MediaPicker } from '../MediaPicker';
import { NativeSelect, SectionTitle } from '../fields';

function PromptText({ item, placeholder }: { item: DocItem; placeholder: string }) {
  const { update, readOnly } = useEditor();
  return (
    <Input
      dir="auto"
      className="h-8 flex-1 min-w-40"
      placeholder={placeholder}
      maxLength={500}
      value={item.prompt.text ?? ''}
      disabled={readOnly}
      onChange={(e) =>
        update((d) =>
          updateItem(d, item.id, (i) => ({
            ...i,
            prompt: { ...i.prompt, kind: i.prompt.kind === 'emoji' ? 'emoji' : 'text', text: e.target.value },
          })),
        )
      }
    />
  );
}

function SortableRow({ item, index }: { item: DocItem; index: number }) {
  const { update, readOnly, doc } = useEditor();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: readOnly,
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-md border border-border bg-card ${isDragging ? 'opacity-60 shadow-md' : ''}`}
    >
      <div className="flex items-center gap-2 p-2">
        <button
          type="button"
          className="cursor-grab text-muted-foreground disabled:cursor-default"
          aria-label="Drag to reorder"
          disabled={readOnly}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className="w-6 text-xs tabular-nums text-muted-foreground">{index + 1}</span>
        <PromptText item={item} placeholder={`Item ${index + 1}`} />
        {!readOnly && (
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="Delete"
            disabled={doc.items.length <= 2}
            onClick={() => update((d) => removeItem(d, item.id))}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      <details className="border-t border-border px-3 py-2">
        <summary className="cursor-pointer text-xs text-muted-foreground">Picture, hint, explanation</summary>
        <div className="space-y-3 pt-3">
          <MediaPicker
            kind="image"
            value={item.prompt.mediaId}
            onChange={(mediaId) =>
              update((d) =>
                updateItem(d, item.id, (i) => ({
                  ...i,
                  prompt: mediaId
                    ? { kind: 'image', mediaId, text: i.prompt.text ?? '' }
                    : { kind: 'text', text: i.prompt.text ?? '' },
                })),
              )
            }
          />
          <ItemExtras item={item} onChange={(next) => update((d) => updateItem(d, item.id, () => next))} />
        </div>
      </details>
    </div>
  );
}

/** ORDER_UP: the list in its correct order; players get it shuffled. */
export function OrderUpForm() {
  const { doc, update, readOnly } = useEditor();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    update((d) =>
      moveItem(
        d,
        d.items.findIndex((i) => i.id === active.id),
        d.items.findIndex((i) => i.id === over.id),
      ),
    );
  };
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Put the items in their right order, first at the top (earliest, smallest…). Drag the handle to
        reorder; players get them shuffled.
      </p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={doc.items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {doc.items.map((item, index) => (
              <SortableRow key={item.id} item={item} index={index} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {!readOnly && (
        <Button type="button" size="sm" onClick={() => update(addItem)}>
          <Plus className="h-3.5 w-3.5" /> Add an item
        </Button>
      )}
    </div>
  );
}

/** SORTABLE: the groups, then each item with the group it belongs in. */
export function SortableForm() {
  const { doc, update, readOnly } = useEditor();
  const buckets = doc.buckets ?? [];
  const setBucket = (id: string, patch: { text?: string; mediaId?: string | undefined }) =>
    update((d) => ({
      ...d,
      buckets: (d.buckets ?? []).map((b) => {
        if (b.id !== id) return b;
        const next = { ...b, ...patch, text: patch.text ?? b.text ?? '' };
        if (!next.mediaId) delete next.mediaId;
        return next;
      }),
    }));
  const addTo = (bucketId: string) =>
    update((d) => {
      const taken = takenIds(d);
      const item: DocItem = {
        id: newId('s', taken),
        prompt: { kind: 'text', text: '' },
        input: { kind: 'drag_bucket' },
        bucketId,
      };
      return { ...d, items: [...d.items, item] };
    });

  return (
    <div className="space-y-4">
      <Card className="gap-3 p-4">
        <SectionTitle
          actions={
            !readOnly &&
            buckets.length < 12 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  update((d) => ({ ...d, buckets: [...(d.buckets ?? []), { id: newId('b', takenIds(d)), text: '' }] }))
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add a group
              </Button>
            )
          }
        >
          Groups ({buckets.length} of 2–12)
        </SectionTitle>
        {buckets.map((b, k) => (
          <div key={b.id} className="flex flex-wrap items-center gap-2">
            <Input
              dir="auto"
              className="h-8 flex-1 min-w-40"
              placeholder={`Group ${k + 1}`}
              maxLength={200}
              value={b.text ?? ''}
              disabled={readOnly}
              onChange={(e) => setBucket(b.id, { text: e.target.value })}
            />
            <MediaPicker kind="image" value={b.mediaId} onChange={(mediaId) => setBucket(b.id, { mediaId })} />
            {!readOnly && (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Remove the group"
                disabled={buckets.length <= 2}
                onClick={() => update((d) => removeBucket(d, b.id))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </Card>

      <div className="grid gap-3 lg:grid-cols-2">
        {buckets.map((b, k) => {
          const items = doc.items.filter((i) => i.bucketId === b.id);
          return (
            <Card key={b.id} className="gap-2 p-4">
              <SectionTitle>
                <bdi>{b.text || `Group ${k + 1}`}</bdi>{' '}
                <span className="text-xs font-normal text-muted-foreground">· {items.length}</span>
              </SectionTitle>
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <PromptText item={item} placeholder="Item" />
                  <NativeSelect
                    aria-label="Group"
                    className="h-8 w-36"
                    value={item.bucketId ?? ''}
                    disabled={readOnly}
                    onChange={(v) => update((d) => updateItem(d, item.id, (i) => ({ ...i, bucketId: v })))}
                  >
                    {buckets.map((x, n) => (
                      <option key={x.id} value={x.id}>
                        {x.text || `Group ${n + 1}`}
                      </option>
                    ))}
                  </NativeSelect>
                  {!readOnly && (
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label="Delete"
                      disabled={doc.items.length <= 1}
                      onClick={() => update((d) => removeItem(d, item.id))}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <Button type="button" size="sm" variant="ghost" className="self-start" onClick={() => addTo(b.id)}>
                  <Plus className="h-3.5 w-3.5" /> Add to this group
                </Button>
              )}
            </Card>
          );
        })}
      </div>
      {doc.items.some((i) => !buckets.some((b) => b.id === i.bucketId)) && (
        <p className="text-xs text-destructive">Some items have no group; pick one for each.</p>
      )}
    </div>
  );
}

/**
 * CLICKABLE: each question names its tile in the pool; tiles no question uses
 * are decoys. Players tap tiles from the shuffled pool.
 */
export function ClickableForm() {
  const { doc, update, readOnly } = useEditor();
  const pool = doc.pool ?? [];
  const used = new Set(doc.items.map((i) => i.poolOptionId));
  const decoys = pool.filter((o) => !used.has(o.id));
  const setTile = (id: string, text: string) =>
    update((d) => ({ ...d, pool: (d.pool ?? []).map((o) => (o.id === id ? { ...o, text } : o)) }));

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        A question is what players are asked; its tile is what they tap. Leave the question as the
        tile's own text for a plain "tap them all" quiz.
      </p>
      <Card className="gap-2 p-4">
        <SectionTitle>Questions and their tiles</SectionTitle>
        <div className="hidden grid-cols-[1fr_1fr_auto] gap-2 text-xs text-muted-foreground md:grid">
          <span>Question</span>
          <span>Right tile</span>
          <span />
        </div>
        {doc.items.map((item, k) => {
          const tile = pool.find((o) => o.id === item.poolOptionId);
          return (
            <div key={item.id} className="grid gap-2 md:grid-cols-[1fr_1fr_auto] md:items-center">
              <PromptText item={item} placeholder={`Question ${k + 1}`} />
              <Input
                dir="auto"
                className="h-8"
                placeholder="Tile text"
                maxLength={200}
                value={tile?.text ?? ''}
                disabled={readOnly || !tile}
                onChange={(e) => tile && setTile(tile.id, e.target.value)}
              />
              {!readOnly && (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Delete"
                  disabled={doc.items.length <= 1}
                  onClick={() => update((d) => removeItem(d, item.id))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          );
        })}
        {!readOnly && (
          <Button type="button" size="sm" className="self-start" onClick={() => update(addItem)}>
            <Plus className="h-3.5 w-3.5" /> Add a question
          </Button>
        )}
      </Card>

      <Card className="gap-2 p-4">
        <SectionTitle
          actions={
            !readOnly && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => update((d) => ({ ...d, pool: [...(d.pool ?? []), { id: newId('d', takenIds(d)), text: '' }] }))}
              >
                <Plus className="h-3.5 w-3.5" /> Add a decoy
              </Button>
            )
          }
        >
          Decoys ({decoys.length})
        </SectionTitle>
        {decoys.length === 0 && <p className="text-xs text-muted-foreground">Wrong tiles mixed into the pool.</p>}
        {decoys.map((o) => (
          <div key={o.id} className="flex items-center gap-2">
            <Input
              dir="auto"
              className="h-8 flex-1"
              placeholder="Wrong tile"
              maxLength={200}
              value={o.text ?? ''}
              disabled={readOnly}
              onChange={(e) => setTile(o.id, e.target.value)}
            />
            {!readOnly && (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Remove the decoy"
                onClick={() => update((d) => ({ ...d, pool: (d.pool ?? []).filter((x) => x.id !== o.id) }))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </Card>
    </div>
  );
}
