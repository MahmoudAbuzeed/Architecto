import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, MapPin, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAsyncData } from '@/hooks/useAsyncData';
import { lammaQuizService, type MapAsset } from '@/services/lamma/quiz.service';
import type { DocItem, InputKind } from '@/types/lamma';
import { useAction } from '../../useAction';
import { isArabic, useEditor } from '../editor-context';
import { blankInput } from '../formats';
import { ensureAllowed, removeItem, setItemKind, toggleMapRegion, updateItem } from '../doc-ops';
import { newId, takenIds } from '../ids';
import { regionAt, sanitizeSvg } from '../map-svg';
import { InputEditor } from '../InputEditor';
import { NativeSelect, SectionTitle } from '../fields';

function MapSvg({
  url,
  known,
  picked,
  onToggle,
}: {
  url: string;
  known: ReadonlySet<string>;
  picked: ReadonlySet<string>;
  onToggle: (svgId: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [markup, setMarkup] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(url)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        if (!live) return;
        const safe = sanitizeSvg(text);
        if (safe) setMarkup(safe);
        else setFailed(true);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [url]);

  useEffect(() => {
    const root = box.current;
    if (!root || !markup) return;
    for (const id of known) {
      const el = root.querySelector<SVGElement>(`[id="${CSS.escape(id)}"]`);
      if (!el) continue;
      el.style.cursor = 'pointer';
      el.style.fill = picked.has(id) ? 'var(--primary)' : '';
      el.style.fillOpacity = picked.has(id) ? '0.85' : '';
    }
  }, [markup, known, picked]);

  if (failed) {
    return <p className="text-xs text-muted-foreground">The map picture could not be loaded here; use the list.</p>;
  }
  if (!markup) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return (
    <div
      ref={box}
      dir="ltr"
      className="max-h-[480px] overflow-auto rounded-md border border-border bg-muted p-2"
      onClick={(e) => {
        const id = box.current && regionAt(e.target as Element, box.current, known);
        if (id) onToggle(id);
      }}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

function regionName(map: MapAsset | null, svgId: string, lang: string): string {
  const r = map?.regions[svgId];
  if (!r) return svgId;
  return isArabic(lang) ? r.nameAr : r.nameEn;
}

/** MAP: pick a map, pick the regions players must find, word each question. */
export function MapForm() {
  const { doc, update, lang, readOnly } = useEditor();
  const { ask, dialog } = useAction();
  const maps = useAsyncData((s) => lammaQuizService.maps(s), []);
  const mapRef = doc.mapAssetId;
  const mapData = useAsyncData(
    () => (mapRef ? lammaQuizService.map(mapRef) : Promise.resolve(null)),
    [mapRef],
    { skip: !mapRef },
  );
  const map: MapAsset | null =
    mapRef && mapData.data && (mapData.data.id === mapRef || mapData.data.slug === mapRef) ? mapData.data : null;
  const loading = mapData.isLoading;
  const [query, setQuery] = useState('');

  const regions = useMemo(() => doc.regions ?? [], [doc.regions]);
  const picked = useMemo(() => new Set(regions.map((r) => r.svgId ?? '')), [regions]);
  const known = useMemo(() => new Set(Object.keys(map?.regions ?? {})), [map]);
  const all = useMemo(
    () =>
      Object.keys(map?.regions ?? {})
        .map((svgId) => ({ svgId, name: regionName(map, svgId, lang) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [map, lang],
  );
  const shown = all.filter((r) => !query || r.name.toLowerCase().includes(query.toLowerCase()) || r.svgId.toLowerCase().includes(query.toLowerCase()));

  const toggle = (svgId: string) => {
    if (readOnly) return;
    update((d) => toggleMapRegion(d, svgId, regionName(map, svgId, lang)));
  };

  const chooseMap = (id: string) => {
    const apply = () =>
      update((d) => ({
        ...d,
        mapAssetId: id || undefined,
        regions: [],
        items: d.items.filter((i) => i.input.kind === 'point_map'),
      }));
    if (!regions.length) return apply();
    void ask({
      title: 'Change the map?',
      description: 'The regions picked on this map and their questions are removed.',
      confirmLabel: 'Change map',
      destructive: true,
      run: async () => apply(),
    });
  };

  const addPin = () =>
    update((d) => {
      const taken = takenIds(d);
      const id = newId('pin', taken);
      const item: DocItem = {
        id,
        prompt: { kind: 'text', text: '' },
        input: blankInput('point_map', id, taken),
      };
      return ensureAllowed({ ...d, items: [...d.items, item] }, 'point_map');
    });

  return (
    <div className="space-y-4">
      <Card className="gap-3 p-4">
        <SectionTitle>The map</SectionTitle>
        <div className="flex items-center gap-2">
          <NativeSelect aria-label="Map" className="max-w-xs" value={doc.mapAssetId ?? ''} disabled={readOnly} onChange={chooseMap}>
            <option value="">Choose a map…</option>
            {(maps.data ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.nameEn} · {m.nameAr}
              </option>
            ))}
          </NativeSelect>
          {(loading || maps.isLoading) && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
        {map?.svgUrl && (
          <MapSvg key={map.svgUrl} url={map.svgUrl} known={known} picked={picked} onToggle={toggle} />
        )}
        {map && !map.svgUrl && (
          <p className="text-xs text-muted-foreground">
            The app carries this map itself, so there is no picture here: pick regions from the list.
          </p>
        )}
      </Card>

      {map && (
        <Card className="gap-2 p-4">
          <SectionTitle>
            Regions ({regions.length} of {all.length} picked)
          </SectionTitle>
          <div className="relative max-w-xs">
            <Search className="absolute start-2 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input className="h-8 ps-7" placeholder="Find a region" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="grid max-h-64 grid-cols-2 gap-1 overflow-auto md:grid-cols-3">
            {shown.map((r) => (
              <label key={r.svgId} className="flex items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-muted">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={picked.has(r.svgId)}
                  disabled={readOnly}
                  onChange={() => toggle(r.svgId)}
                />
                <span dir="auto" className="truncate">
                  {r.name}
                </span>
                <span className="ms-auto font-mono text-[10px] text-muted-foreground">{r.svgId}</span>
              </label>
            ))}
          </div>
        </Card>
      )}

      <Card className="gap-2 p-4">
        <SectionTitle
          actions={
            !readOnly && (
              <Button type="button" size="sm" variant="outline" onClick={addPin}>
                <MapPin className="h-3.5 w-3.5" /> Add a pin question
              </Button>
            )
          }
        >
          Questions ({doc.items.length})
        </SectionTitle>
        <p className="text-xs text-muted-foreground">
          Each picked region asks players to find it; a pin question asks them to drop a pin near a
          point instead.
        </p>
        {doc.items.map((item, k) => (
          <div key={item.id} className="space-y-2 rounded-md border border-border p-2">
            <div className="flex flex-wrap items-center gap-2">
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
                aria-label="Answer type"
                className="h-8 w-36"
                value={item.input.kind}
                disabled={readOnly}
                onChange={(v) => update((d) => setItemKind(d, item.id, v as InputKind))}
              >
                <option value="tap_region">Tap the region</option>
                <option value="point_map">Drop a pin</option>
              </NativeSelect>
              {item.input.kind === 'tap_region' && (
                <NativeSelect
                  aria-label="Region"
                  className="h-8 w-44"
                  value={item.regionId ?? ''}
                  disabled={readOnly}
                  onChange={(v) => update((d) => updateItem(d, item.id, (i) => ({ ...i, regionId: v || undefined })))}
                >
                  <option value="">No region</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label || r.svgId}
                    </option>
                  ))}
                </NativeSelect>
              )}
              {!readOnly && (
                <Button type="button" size="icon-sm" variant="ghost" aria-label="Delete the question" onClick={() => update((d) => removeItem(d, item.id))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            {item.input.kind === 'point_map' && (
              <InputEditor item={item} onChange={(next) => update((d) => updateItem(d, item.id, () => next))} />
            )}
          </div>
        ))}
      </Card>
      {dialog}
    </div>
  );
}
