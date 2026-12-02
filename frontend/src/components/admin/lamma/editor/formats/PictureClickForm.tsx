import { useState } from 'react';
import { Circle, Loader2, MousePointer2, Pentagon, Plus, Square, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from '@/lib/toast';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { DocItem, MediaRef, RegionShape } from '@/types/lamma';
import { coverUrl } from '../../format';
import { useEditor } from '../editor-context';
import { removeItem, removeRegion, updateItem } from '../doc-ops';
import { newId, takenIds } from '../ids';
import { imageSize } from '../upload';
import { MediaPicker } from '../MediaPicker';
import { NativeSelect, SectionTitle } from '../fields';
import { RegionCanvas, type RegionTool } from './RegionCanvas';

const TOOLS: Array<{ tool: RegionTool; label: string; icon: typeof Square }> = [
  { tool: 'select', label: 'Select', icon: MousePointer2 },
  { tool: 'rect', label: 'Rectangle', icon: Square },
  { tool: 'circle', label: 'Circle', icon: Circle },
  { tool: 'polygon', label: 'Polygon', icon: Pentagon },
];

/**
 * PICTURE_CLICK: one picture, spots drawn on it, and questions that each point
 * at the spot players must tap.
 */
export function PictureClickForm() {
  const { doc, update, readOnly } = useEditor();
  const [tool, setTool] = useState<RegionTool>('rect');
  const [selected, setSelected] = useState<string | null>(null);
  const [sizing, setSizing] = useState(false);
  const regions = doc.regions ?? [];
  const media = (doc.media ?? []).find((m) => m.id === doc.image?.mediaId);

  const setPicture = async (mediaId: string | undefined, picked?: MediaRef) => {
    if (!mediaId) {
      update((d) => {
        const out = { ...d };
        delete out.image;
        return out;
      });
      return;
    }
    const ref = picked ?? (doc.media ?? []).find((m) => m.id === mediaId);
    if (!ref) return;
    setSizing(true);
    try {
      let size: { width: number; height: number } | null = null;
      try {
        const view = await lammaQuizService.mediaStatus(ref.assetId);
        if (view.width && view.height) size = { width: view.width, height: view.height };
      } catch {
        size = null;
      }
      size ??= await imageSize(coverUrl(ref.assetId));
      const measured = size;
      update((d) => ({ ...d, image: { mediaId, width: measured.width, height: measured.height } }));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSizing(false);
    }
  };

  const create = (shape: RegionShape) => {
    const taken = takenIds(doc);
    const id = newId('r', taken);
    const item: DocItem = {
      id: newId('t', taken),
      prompt: { kind: 'text', text: '' },
      input: { kind: 'tap_region' },
      regionId: id,
    };
    update((d) => ({ ...d, regions: [...(d.regions ?? []), { id, shape, label: '' }], items: [...d.items, item] }));
    setSelected(id);
  };

  const setLabel = (id: string, label: string) =>
    update((d) => {
      const old = (d.regions ?? []).find((r) => r.id === id)?.label ?? '';
      return {
        ...d,
        regions: (d.regions ?? []).map((r) => (r.id === id ? { ...r, label } : r)),
        // A question still named after the spot follows the new name.
        items: d.items.map((i) =>
          i.regionId === id && (i.prompt.text ?? '') === old ? { ...i, prompt: { ...i.prompt, text: label } } : i,
        ),
      };
    });

  return (
    <div className="space-y-4">
      <Card className="gap-3 p-4">
        <SectionTitle>The picture</SectionTitle>
        <div className="flex items-center gap-2">
          <MediaPicker kind="image" value={doc.image?.mediaId} onChange={(id, ref) => void setPicture(id, ref)} />
          {sizing && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          {doc.image && (
            <span className="text-xs text-muted-foreground">
              {doc.image.width} × {doc.image.height} px
            </span>
          )}
        </div>
        {regions.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Spots are measured on this picture; check them if you change it.
          </p>
        )}
      </Card>

      {doc.image && media && (
        <Card className="gap-3 p-4">
          {!readOnly && (
            <div className="flex flex-wrap items-center gap-2">
              {TOOLS.map(({ tool: t, label, icon: Icon }) => (
                <Button key={t} type="button" size="sm" variant={tool === t ? 'default' : 'outline'} onClick={() => setTool(t)}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </Button>
              ))}
              {selected && (
                <Button type="button" size="sm" variant="ghost" className="ms-auto text-destructive" onClick={() => {
                  update((d) => removeRegion(d, selected));
                  setSelected(null);
                }}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete the selected spot
                </Button>
              )}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            {tool === 'polygon'
              ? 'Click each corner; click the first corner again (or double-click) to close the shape. Esc cancels.'
              : tool === 'select'
                ? 'Click a spot to select it.'
                : 'Drag over the picture to draw a spot.'}
          </p>
          <RegionCanvas
            src={coverUrl(media.assetId)}
            width={doc.image.width}
            height={doc.image.height}
            regions={regions}
            selectedId={selected}
            tool={readOnly ? 'select' : tool}
            readOnly={readOnly}
            onCreate={create}
            onSelect={setSelected}
          />
        </Card>
      )}

      <Card className="gap-2 p-4">
        <SectionTitle>Spots ({regions.length})</SectionTitle>
        {regions.length === 0 && (
          <p className="text-xs text-muted-foreground">Draw spots on the picture; each gets a question.</p>
        )}
        {regions.map((r) => (
          <div
            key={r.id}
            className={`flex items-center gap-2 rounded-md px-2 py-1 ${r.id === selected ? 'bg-amber-500/10' : ''}`}
            onClick={() => setSelected(r.id)}
          >
            <span className="w-20 shrink-0 truncate font-mono text-[11px] text-muted-foreground">{r.shape?.type}</span>
            <Input
              dir="auto"
              className="h-8 flex-1"
              placeholder="Name of the spot"
              maxLength={100}
              value={r.label ?? ''}
              disabled={readOnly}
              onChange={(e) => setLabel(r.id, e.target.value)}
            />
            <span className="text-xs text-muted-foreground">
              {doc.items.filter((i) => i.regionId === r.id).length} q
            </span>
            {!readOnly && (
              <Button type="button" size="icon-sm" variant="ghost" aria-label="Delete the spot" onClick={() => update((d) => removeRegion(d, r.id))}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </Card>

      <Card className="gap-2 p-4">
        <SectionTitle
          actions={
            !readOnly &&
            regions.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  update((d) => {
                    const taken = takenIds(d);
                    const regionId = selected ?? regions[0].id;
                    const label = regions.find((r) => r.id === regionId)?.label ?? '';
                    return {
                      ...d,
                      items: [...d.items, { id: newId('t', taken), prompt: { kind: 'text', text: label }, input: { kind: 'tap_region' }, regionId }],
                    };
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add a question
              </Button>
            )
          }
        >
          Questions ({doc.items.length})
        </SectionTitle>
        {doc.items.map((item, k) => (
          <div key={item.id} className="flex flex-wrap items-center gap-2">
            <span className="w-6 text-xs tabular-nums text-muted-foreground">{k + 1}</span>
            <Input
              dir="auto"
              className="h-8 flex-1 min-w-40"
              placeholder="What players look for"
              maxLength={500}
              value={item.prompt.text ?? ''}
              disabled={readOnly}
              onChange={(e) => update((d) => updateItem(d, item.id, (i) => ({ ...i, prompt: { ...i.prompt, kind: 'text', text: e.target.value } })))}
            />
            <NativeSelect
              aria-label="Spot to tap"
              className="h-8 w-44"
              value={item.regionId ?? ''}
              disabled={readOnly}
              onChange={(v) => update((d) => updateItem(d, item.id, (i) => ({ ...i, regionId: v || undefined })))}
            >
              <option value="">No spot</option>
              {regions.map((r, n) => (
                <option key={r.id} value={r.id}>
                  {r.label || `Spot ${n + 1}`}
                </option>
              ))}
            </NativeSelect>
            {!readOnly && (
              <Button type="button" size="icon-sm" variant="ghost" aria-label="Delete the question" onClick={() => update((d) => removeItem(d, item.id))}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </Card>
    </div>
  );
}
