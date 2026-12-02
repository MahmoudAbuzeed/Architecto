import { describe, expect, it } from 'vitest';
import { QUIZ_FORMATS } from '@/types/lamma';
import { defaultDoc, DEFAULT_SETTINGS, FORMAT_INPUTS, ITEM_KINDS, newItem } from './formats';
import { ID_PATTERN, newId, takenIds } from './ids';
import { schemaGaps } from './schema-gaps';

describe('defaultDoc', () => {
  it.each(QUIZ_FORMATS)('%s starts with settings the format allows', (format) => {
    const doc = defaultDoc(format);
    expect(doc.format).toBe(format);
    expect(doc.version).toBe(1);
    for (const k of doc.settings.allowedInputs) expect(FORMAT_INPUTS[format]).toContain(k);
    expect(doc.settings.allowedInputs).toContain(doc.settings.defaultInput);
    for (const k of ITEM_KINDS[format]) expect(FORMAT_INPUTS[format]).toContain(k);
  });

  it.each(QUIZ_FORMATS.filter((f) => f !== 'PICTURE_CLICK' && f !== 'MAP'))(
    '%s starts needing nothing but the answers the admin writes',
    (format) => {
      // The schema refuses an empty answer, so a blank typed question waits for one.
      expect(schemaGaps(defaultDoc(format)).every((g) => g.endsWith('write the answer.'))).toBe(true);
    },
  );

  it('asks for the picture and the map first', () => {
    expect(schemaGaps(defaultDoc('PICTURE_CLICK'))).toContain('Choose the picture players tap on.');
    expect(schemaGaps(defaultDoc('MAP'))).toContain('Choose a map.');
  });

  it('gives every id the schema pattern and no id twice', () => {
    for (const format of QUIZ_FORMATS) {
      const doc = defaultDoc(format);
      const ids = [
        ...doc.items.map((i) => i.id),
        ...doc.items.flatMap((i) => i.input.options?.map((o) => o.id) ?? []),
        ...(doc.pool ?? []).map((o) => o.id),
        ...(doc.buckets ?? []).map((o) => o.id),
      ];
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(ID_PATTERN);
    }
  });

  it('links the format-specific answers', () => {
    const clickable = defaultDoc('CLICKABLE');
    expect(clickable.pool?.map((o) => o.id)).toContain(clickable.items[0].poolOptionId);
    const sortable = defaultDoc('SORTABLE');
    expect(sortable.buckets).toHaveLength(2);
    expect(sortable.buckets?.map((b) => b.id)).toContain(sortable.items[0].bucketId);
    expect(defaultDoc('ORDER_UP').items.map((i) => i.orderIndex)).toEqual([0, 1, 2]);
    const grid = defaultDoc('GRID');
    expect(grid.items.length).toBe(10);
    expect(grid.items.every((i) => i.gridCells?.length === 5)).toBe(true);
    expect(defaultDoc('CLASSIC').settings).toEqual(DEFAULT_SETTINGS.CLASSIC);
  });
});

describe('newItem', () => {
  it('uses the default input and gives a typed question an answer', () => {
    const doc = defaultDoc('CLASSIC');
    const item = newItem(doc);
    expect(item.input.kind).toBe('typed');
    expect(item.answer).toEqual({ canonical: '', aliases: [] });
    expect(item.id).not.toBe(doc.items[0].id);
  });

  it('makes a multiple-choice question with four choices, the first one right', () => {
    const item = newItem(defaultDoc('MULTIPLE_CHOICE'));
    expect(item.input.options).toHaveLength(4);
    expect(item.input.correctOptionId).toBe(item.input.options?.[0].id);
    expect(item.answer).toBeUndefined();
  });
});

describe('newId', () => {
  it('never hands out an id already taken', () => {
    const taken = new Set<string>();
    const ids = Array.from({ length: 500 }, () => newId('q', taken));
    expect(new Set(ids).size).toBe(500);
    for (const id of ids) expect(id).toMatch(/^q[a-z0-9]{5,12}$/);
  });

  it('strips characters the id pattern forbids from the prefix', () => {
    expect(newId('a b/ج', new Set())).toMatch(/^ab[a-z0-9]{5}$/);
  });

  it('collects ids of every kind from a document', () => {
    const doc = defaultDoc('MULTIPLE_CHOICE');
    const ids = takenIds(doc);
    expect(ids.has(doc.items[0].id)).toBe(true);
    expect(ids.has(doc.items[0].input.options![1].id)).toBe(true);
  });
});
