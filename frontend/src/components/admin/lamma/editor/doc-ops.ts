import type { DocItem, DocOption, InputKind, QuizDoc, QuizDraft } from '@/types/lamma';
import { blankInput, DEFAULT_SETTINGS, defaultDoc, FORMAT_INPUTS, newItem, TEXT_INPUTS } from './formats';
import { syncGrid } from './grid';
import { newId, takenIds } from './ids';

/**
 * A pack the server has just made holds no question: its schema refuses a
 * blank one, so the editor starts from the format's blank questions and keeps
 * them here until they pass.
 */
export function starterDoc(draft: Pick<QuizDraft, 'doc' | 'format' | 'publishedVersion'>): QuizDoc {
  if (draft.publishedVersion > 0 || (draft.doc.items?.length ?? 0) > 0) return draft.doc;
  return { ...defaultDoc(draft.format), ...(draft.doc.media && { media: draft.doc.media }) };
}

/**
 * Fills what a format needs but a stored draft may lack (a new quiz the server
 * created from its empty document has no pool, regions or buckets yet).
 */
export function normalizeDoc(doc: QuizDoc): QuizDoc {
  const defaults = DEFAULT_SETTINGS[doc.format];
  const allowed = (doc.settings?.allowedInputs ?? []).filter((k) =>
    FORMAT_INPUTS[doc.format].includes(k),
  );
  const out: QuizDoc = {
    ...doc,
    version: 1,
    settings: {
      ...defaults,
      ...doc.settings,
      allowedInputs: allowed.length ? allowed : [...defaults.allowedInputs],
    },
    items: doc.items ?? [],
  };
  if (!out.settings.allowedInputs.includes(out.settings.defaultInput)) {
    out.settings.defaultInput = out.settings.allowedInputs[0];
  }
  switch (doc.format) {
    case 'CLICKABLE':
      out.pool = out.pool ?? [];
      break;
    case 'PICTURE_CLICK':
    case 'MAP':
      out.regions = out.regions ?? [];
      break;
    case 'SORTABLE':
      if (!out.buckets || out.buckets.length < 2) {
        const taken = takenIds(out);
        out.buckets = [...(out.buckets ?? [])];
        while (out.buckets.length < 2) out.buckets.push({ id: newId('b', taken), text: '' });
      }
      break;
    case 'GRID':
      return syncGrid(out);
    default:
      break;
  }
  return out;
}

export function updateItem(doc: QuizDoc, id: string, fn: (item: DocItem) => DocItem): QuizDoc {
  return { ...doc, items: doc.items.map((i) => (i.id === id ? fn(i) : i)) };
}

/** ORDER_UP: an item's position in the list is its correct position. */
export function withOrderIndex(doc: QuizDoc): QuizDoc {
  if (doc.format !== 'ORDER_UP') return doc;
  return { ...doc, items: doc.items.map((item, orderIndex) => ({ ...item, orderIndex })) };
}

export function moveItem(doc: QuizDoc, from: number, to: number): QuizDoc {
  if (from === to || from < 0 || to < 0 || from >= doc.items.length || to >= doc.items.length) {
    return doc;
  }
  const items = [...doc.items];
  const [moved] = items.splice(from, 1);
  items.splice(to, 0, moved);
  return withOrderIndex({ ...doc, items });
}

/** Appends a blank question of the format (CLICKABLE also gets its pool tile). */
export function addItem(doc: QuizDoc): QuizDoc {
  const taken = takenIds(doc);
  if (doc.format === 'CLICKABLE') {
    const option: DocOption = { id: newId('p', taken), text: '' };
    const item: DocItem = {
      id: newId('q', taken),
      prompt: { kind: 'text', text: '' },
      input: { kind: 'tap_region' },
      poolOptionId: option.id,
    };
    return { ...doc, pool: [...(doc.pool ?? []), option], items: [...doc.items, item] };
  }
  const item = newItem(doc, taken);
  if (doc.format === 'ORDER_UP') {
    item.input = { kind: 'drag_order' };
    delete item.answer;
  }
  if (doc.format === 'SORTABLE') {
    item.input = { kind: 'drag_bucket' };
    item.bucketId = doc.buckets?.[0]?.id;
    delete item.answer;
  }
  if (doc.format === 'PICTURE_CLICK' || doc.format === 'MAP') {
    item.input = { kind: 'tap_region' };
    delete item.answer;
  }
  return withOrderIndex({ ...doc, items: [...doc.items, item] });
}

/** Removes a question; a CLICKABLE tile only this question used goes with it. */
export function removeItem(doc: QuizDoc, id: string): QuizDoc {
  const item = doc.items.find((i) => i.id === id);
  const items = doc.items.filter((i) => i.id !== id);
  let pool = doc.pool;
  if (doc.format === 'CLICKABLE' && item?.poolOptionId) {
    const stillUsed = items.some((i) => i.poolOptionId === item.poolOptionId);
    if (!stillUsed) pool = (pool ?? []).filter((o) => o.id !== item.poolOptionId);
  }
  return withOrderIndex({ ...doc, items, ...(pool && { pool }) });
}

/** A copy right after the original, with fresh ids for it and its choices. */
export function duplicateItem(doc: QuizDoc, id: string): QuizDoc {
  const index = doc.items.findIndex((i) => i.id === id);
  if (index < 0) return doc;
  const taken = takenIds(doc);
  const source = doc.items[index];
  const copy: DocItem = JSON.parse(JSON.stringify(source)) as DocItem;
  copy.id = newId('q', taken);
  if (copy.input.options) {
    const map = new Map<string, string>();
    copy.input.options = copy.input.options.map((o) => {
      const next = newId(`${copy.id}o`, taken);
      map.set(o.id, next);
      return { ...o, id: next };
    });
    if (copy.input.correctOptionId) copy.input.correctOptionId = map.get(copy.input.correctOptionId);
  }
  let pool = doc.pool;
  if (doc.format === 'CLICKABLE' && source.poolOptionId) {
    const tile = doc.pool?.find((o) => o.id === source.poolOptionId);
    const option: DocOption = { ...(tile ?? { text: '' }), id: newId('p', taken) };
    copy.poolOptionId = option.id;
    pool = [...(doc.pool ?? []), option];
  }
  const items = [...doc.items];
  items.splice(index + 1, 0, copy);
  return withOrderIndex({ ...doc, items, ...(pool && { pool }) });
}

/** Lets players use `kind` if the quiz did not allow it yet. */
export function ensureAllowed(doc: QuizDoc, kind: InputKind): QuizDoc {
  if (doc.settings.allowedInputs.includes(kind)) return doc;
  if (!FORMAT_INPUTS[doc.format].includes(kind)) return doc;
  return { ...doc, settings: { ...doc.settings, allowedInputs: [...doc.settings.allowedInputs, kind] } };
}

/** Switches a question to another answer shape; a typed answer survives the trip. */
export function setItemKind(doc: QuizDoc, id: string, kind: InputKind): QuizDoc {
  const taken = takenIds(doc);
  const next = updateItem(doc, id, (item) => {
    if (item.input.kind === kind) return item;
    const out: DocItem = { ...item, input: blankInput(kind, item.id, taken) };
    if (TEXT_INPUTS.has(kind)) out.answer = item.answer ?? { canonical: '', aliases: [] };
    else delete out.answer;
    return out;
  });
  return ensureAllowed(next, kind);
}

/** How many places point at a media entry. */
export function mediaUsage(doc: QuizDoc, mediaId: string): number {
  let n = doc.image?.mediaId === mediaId ? 1 : 0;
  const options = (o?: DocOption[]) => (o ?? []).filter((x) => x.mediaId === mediaId).length;
  n += options(doc.pool) + options(doc.buckets);
  for (const item of doc.items) {
    if (item.prompt.mediaId === mediaId) n++;
    if (item.mediaId === mediaId) n++;
    n += options(item.input.options);
  }
  return n;
}

/** Drops a media entry and every reference to it (a picture prompt falls back to text). */
export function removeMedia(doc: QuizDoc, mediaId: string): QuizDoc {
  const strip = (o: DocOption): DocOption =>
    o.mediaId === mediaId ? { id: o.id, text: o.text ?? '' } : o;
  const out: QuizDoc = {
    ...doc,
    media: (doc.media ?? []).filter((m) => m.id !== mediaId),
    items: doc.items.map((item) => {
      const next: DocItem = { ...item };
      if (item.prompt.mediaId === mediaId) {
        next.prompt = { kind: 'text', text: item.prompt.text ?? '' };
      }
      if (item.mediaId === mediaId) delete next.mediaId;
      if (item.input.options) next.input = { ...item.input, options: item.input.options.map(strip) };
      return next;
    }),
  };
  if (doc.pool) out.pool = doc.pool.map(strip);
  if (doc.buckets) out.buckets = doc.buckets.map(strip);
  if (doc.image?.mediaId === mediaId) delete out.image;
  return out;
}

/**
 * Adds questions built elsewhere (the paste import) under fresh ids, keeping
 * each multiple-choice answer pointing at its own choice.
 */
export function appendItems(doc: QuizDoc, incoming: QuizDoc): QuizDoc {
  const taken = takenIds(doc);
  const items = incoming.items.map((source) => {
    const item: DocItem = JSON.parse(JSON.stringify(source)) as DocItem;
    item.id = newId('q', taken);
    if (item.input.options) {
      const map = new Map<string, string>();
      item.input.options = item.input.options.map((o) => {
        const id = newId(`${item.id}o`, taken);
        map.set(o.id, id);
        return { ...o, id };
      });
      if (item.input.correctOptionId) item.input.correctOptionId = map.get(item.input.correctOptionId);
    }
    return item;
  });
  const known = new Set((doc.columns ?? []).map((c) => c.key));
  const columns = [...(doc.columns ?? []), ...(incoming.columns ?? []).filter((c) => !known.has(c.key))];
  let out: QuizDoc = { ...doc, items: [...doc.items, ...items] };
  if (columns.length) out = { ...out, columns };
  for (const kind of new Set(items.map((i) => i.input.kind))) out = ensureAllowed(out, kind);
  return out;
}

/** SORTABLE: removing a group moves its items to the first group left. */
export function removeBucket(doc: QuizDoc, bucketId: string): QuizDoc {
  const buckets = (doc.buckets ?? []).filter((b) => b.id !== bucketId);
  const fallback = buckets[0]?.id;
  return {
    ...doc,
    buckets,
    items: doc.items.map((i) => (i.bucketId === bucketId ? { ...i, bucketId: fallback } : i)),
  };
}

/** PICTURE_CLICK and MAP: a removed region's questions go too. */
export function removeRegion(doc: QuizDoc, regionId: string): QuizDoc {
  return {
    ...doc,
    regions: (doc.regions ?? []).filter((r) => r.id !== regionId),
    items: doc.items.filter((i) => i.regionId !== regionId),
  };
}

/** A region id from an SVG element id, made to fit the id pattern. */
export function regionIdFor(svgId: string): string {
  return svgId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'region';
}

/**
 * MAP: picks a region on or off. Picking it adds the region and a question
 * whose prompt names it; unpicking removes both.
 */
export function toggleMapRegion(doc: QuizDoc, svgId: string, name: string): QuizDoc {
  const existing = (doc.regions ?? []).find((r) => r.svgId === svgId);
  if (existing) return removeRegion(doc, existing.id);
  const taken = takenIds(doc);
  let id = regionIdFor(svgId);
  if (taken.has(id)) id = newId(`${id.slice(0, 30)}_`, taken);
  taken.add(id);
  const item: DocItem = {
    id: newId('m', taken),
    prompt: { kind: 'text', text: name },
    input: { kind: 'tap_region' },
    regionId: id,
  };
  return {
    ...doc,
    regions: [...(doc.regions ?? []), { id, svgId, label: name }],
    items: [...doc.items, item],
  };
}
