import { describe, expect, it } from 'vitest';
import type { QuizDoc } from '@/types/lamma';
import { defaultDoc } from './formats';
import { addItem, appendItems, duplicateItem, mediaUsage, moveItem, normalizeDoc, removeBucket, removeItem, removeMedia, setItemKind, toggleMapRegion, starterDoc } from './doc-ops';

describe('ORDER_UP', () => {
  it('writes each item’s position as its orderIndex when items move', () => {
    const doc = defaultDoc('ORDER_UP');
    const [a, b, c] = doc.items.map((i) => i.id);
    const moved = moveItem(doc, 0, 2);
    expect(moved.items.map((i) => i.id)).toEqual([b, c, a]);
    expect(moved.items.map((i) => i.orderIndex)).toEqual([0, 1, 2]);
  });

  it('keeps the indices without gaps after a removal and an addition', () => {
    let doc = defaultDoc('ORDER_UP');
    doc = removeItem(doc, doc.items[1].id);
    doc = addItem(doc);
    expect(doc.items.map((i) => i.orderIndex)).toEqual([0, 1, 2]);
    expect(doc.items[2].input.kind).toBe('drag_order');
    expect(doc.items[2].answer).toBeUndefined();
  });

  it('ignores a move out of range', () => {
    const doc = defaultDoc('ORDER_UP');
    expect(moveItem(doc, 0, 9)).toBe(doc);
  });
});

describe('CLICKABLE', () => {
  it('adds a tile with each question and drops it with the question', () => {
    let doc = addItem(defaultDoc('CLICKABLE'));
    expect(doc.pool).toHaveLength(2);
    expect(doc.pool?.map((o) => o.id)).toContain(doc.items[1].poolOptionId);
    doc = removeItem(doc, doc.items[1].id);
    expect(doc.pool).toHaveLength(1);
  });

  it('gives a copied question its own tile', () => {
    const doc = duplicateItem(defaultDoc('CLICKABLE'), defaultDoc('CLICKABLE').items[0].id);
    expect(doc).toBeDefined();
    const base = defaultDoc('CLICKABLE');
    const copy = duplicateItem(base, base.items[0].id);
    expect(copy.items).toHaveLength(2);
    expect(copy.items[1].poolOptionId).not.toBe(copy.items[0].poolOptionId);
    expect(copy.pool).toHaveLength(2);
  });
});

describe('duplicateItem', () => {
  it('re-ids the choices and keeps the right one marked', () => {
    const doc = defaultDoc('MULTIPLE_CHOICE');
    const source = doc.items[0];
    source.input.correctOptionId = source.input.options![2].id;
    const out = duplicateItem(doc, source.id);
    const copy = out.items[1];
    expect(copy.id).not.toBe(source.id);
    expect(copy.input.options!.map((o) => o.id)).not.toEqual(source.input.options!.map((o) => o.id));
    expect(copy.input.correctOptionId).toBe(copy.input.options![2].id);
  });
});

describe('setItemKind', () => {
  it('lets players use the new kind and keeps a typed answer when coming back', () => {
    let doc = defaultDoc('CLASSIC');
    const id = doc.items[0].id;
    doc.items[0].answer = { canonical: 'القاهرة', aliases: ['كايرو'] };
    doc = setItemKind(doc, id, 'mcq');
    expect(doc.settings.allowedInputs).toContain('mcq');
    expect(doc.items[0].input.options).toHaveLength(4);
    expect(doc.items[0].answer).toBeUndefined();
    doc = setItemKind(doc, id, 'typed');
    expect(doc.items[0].answer).toEqual({ canonical: '', aliases: [] });
  });

  it('never allows an input the format does not take', () => {
    const doc = setItemKind(defaultDoc('PICTURE_BOX'), defaultDoc('PICTURE_BOX').items[0].id, 'slider');
    expect(doc.settings.allowedInputs).not.toContain('slider');
  });
});

describe('media', () => {
  it('counts and strips every reference to a removed file', () => {
    const doc: QuizDoc = {
      ...defaultDoc('MULTIPLE_CHOICE'),
      media: [{ id: 'm1', assetId: 'a1', kind: 'image' }],
    };
    doc.items[0].prompt = { kind: 'image', mediaId: 'm1', text: 'Who?' };
    doc.items[0].input.options![0] = { ...doc.items[0].input.options![0], mediaId: 'm1' };
    expect(mediaUsage(doc, 'm1')).toBe(2);
    const out = removeMedia(doc, 'm1');
    expect(out.media).toEqual([]);
    expect(out.items[0].prompt).toEqual({ kind: 'text', text: 'Who?' });
    expect(out.items[0].input.options![0].mediaId).toBeUndefined();
    expect(mediaUsage(out, 'm1')).toBe(0);
  });
});

describe('appendItems', () => {
  it('adds imported questions under fresh ids with their right choice intact', () => {
    const doc = defaultDoc('MULTIPLE_CHOICE');
    const imported: QuizDoc = {
      version: 1,
      format: 'MULTIPLE_CHOICE',
      settings: { defaultInput: 'mcq', allowedInputs: ['mcq'] },
      items: [
        {
          id: 'i1',
          prompt: { kind: 'text', text: 'Q' },
          input: { kind: 'mcq', options: [{ id: 'i1o1', text: 'a' }, { id: 'i1o2', text: 'b' }], correctOptionId: 'i1o2' },
        },
      ],
    };
    const out = appendItems(doc, imported);
    const added = out.items[1];
    expect(added.id).not.toBe('i1');
    expect(added.input.correctOptionId).toBe(added.input.options![1].id);
  });

  it('merges new Classic columns', () => {
    const doc = defaultDoc('CLASSIC');
    const out = appendItems(doc, { ...doc, columns: [{ key: 'hint', label: 'Hint' }], items: [] });
    expect(out.columns).toEqual([{ key: 'hint', label: 'Hint' }]);
  });
});

describe('SORTABLE', () => {
  it('moves a removed group’s items to the first group left', () => {
    let doc = defaultDoc('SORTABLE');
    const [first, second] = doc.buckets!.map((b) => b.id);
    doc = { ...doc, buckets: [...doc.buckets!, { id: 'b3', text: 'third' }], items: [{ ...doc.items[0], bucketId: second }] };
    const out = removeBucket(doc, second);
    expect(out.buckets!.map((b) => b.id)).toEqual([first, 'b3']);
    expect(out.items[0].bucketId).toBe(first);
  });
});

describe('MAP', () => {
  it('adds a picked region with its question and removes both when unpicked', () => {
    let doc = defaultDoc('MAP');
    doc = toggleMapRegion(doc, 'EG-ALX', 'الإسكندرية');
    expect(doc.regions).toEqual([{ id: 'EG-ALX', svgId: 'EG-ALX', label: 'الإسكندرية' }]);
    expect(doc.items[0]).toMatchObject({ prompt: { kind: 'text', text: 'الإسكندرية' }, input: { kind: 'tap_region' }, regionId: 'EG-ALX' });
    doc = toggleMapRegion(doc, 'EG-ALX', 'الإسكندرية');
    expect(doc.regions).toEqual([]);
    expect(doc.items).toEqual([]);
  });

  it('makes a region id fit the pattern', () => {
    const doc = toggleMapRegion(defaultDoc('MAP'), 'path 12/x', 'x');
    expect(doc.regions![0].id).toBe('path_12_x');
    expect(doc.regions![0].svgId).toBe('path 12/x');
  });
});

describe('normalizeDoc', () => {
  it('fills what a server-made empty draft lacks', () => {
    const empty = (format: QuizDoc['format']): QuizDoc => ({
      version: 1,
      format,
      settings: { defaultInput: 'tap_region', allowedInputs: ['tap_region'] },
      items: [],
    });
    expect(normalizeDoc(empty('PICTURE_CLICK')).regions).toEqual([]);
    expect(normalizeDoc(empty('CLICKABLE')).pool).toEqual([]);
    const sortable = normalizeDoc({ ...empty('SORTABLE'), settings: { defaultInput: 'drag_bucket', allowedInputs: ['drag_bucket'] } });
    expect(sortable.buckets).toHaveLength(2);
  });

  it('drops inputs the format does not take and repairs the default', () => {
    const doc = normalizeDoc({
      ...defaultDoc('CLASSIC'),
      settings: { defaultInput: 'tap_region', allowedInputs: ['tap_region', 'typed'] },
    });
    expect(doc.settings.allowedInputs).toEqual(['typed']);
    expect(doc.settings.defaultInput).toBe('typed');
  });
});

describe('starterDoc', () => {
  const empty = { version: 1 as const, format: 'CLASSIC' as const, settings: { defaultInput: 'typed' as const, allowedInputs: ['typed' as const] }, items: [] };

  it('gives a pack the server just made its first blank question', () => {
    const doc = starterDoc({ doc: empty, format: 'CLASSIC', publishedVersion: 0 });
    expect(doc.items).toHaveLength(1);
    expect(doc.items[0].input.kind).toBe('typed');
  });

  it('leaves a draft with questions, or a published quiz, as it is', () => {
    const withItems = { ...empty, items: [{ id: 'q1', prompt: { kind: 'text' as const, text: 'x' }, input: { kind: 'typed' as const } }] };
    expect(starterDoc({ doc: withItems, format: 'CLASSIC', publishedVersion: 0 })).toBe(withItems);
    expect(starterDoc({ doc: empty, format: 'CLASSIC', publishedVersion: 2 })).toBe(empty);
  });
});
