import { describe, expect, it } from 'vitest';
import type { GridCell, QuizDoc } from '@/types/lamma';
import { cellKey, gridSlots, resizeGrid, setClue, setLetter, slotItemId, syncGrid, toggleBlock } from './grid';

/** The contracts' grid-1 fixture: ROME across, OSLO down, LIMA across. */
const LAYOUT = ['ROME#', '#S###', '#LIMA', '#O###'];

function fixtureDoc(): QuizDoc {
  const cells: GridCell[] = [];
  LAYOUT.forEach((line, row) =>
    [...line].forEach((ch, col) => cells.push(ch === '#' ? { row, col, block: true } : { row, col, answer: ch })),
  );
  return {
    version: 1,
    format: 'GRID',
    settings: { defaultInput: 'typed', allowedInputs: ['typed', 'handwriting'] },
    grid: { rows: 4, cols: 5, cells },
    items: [],
  };
}

describe('gridSlots', () => {
  it('numbers word starts in reading order, like the server', () => {
    const blocked = new Set(
      LAYOUT.flatMap((line, r) => [...line].flatMap((ch, c) => (ch === '#' ? [cellKey(r, c)] : []))),
    );
    const { numbers, slots } = gridSlots(4, 5, blocked);
    expect(numbers).toEqual([
      { row: 0, col: 0, number: 1 },
      { row: 0, col: 1, number: 2 },
      { row: 2, col: 1, number: 3 },
    ]);
    expect(slots.map((s) => [s.number, s.direction, s.length])).toEqual([
      [1, 'across', 4],
      [2, 'down', 4],
      [3, 'across', 4],
    ]);
  });

  it('does not count a single open cell as a word', () => {
    const blocked = new Set([cellKey(0, 1), cellKey(1, 0)]);
    const { slots } = gridSlots(2, 2, blocked);
    expect(slots).toEqual([]);
  });
});

describe('syncGrid', () => {
  it('derives the words, their answers, cells and clue lists from the layout', () => {
    const doc = syncGrid(fixtureDoc());
    expect(doc.items.map((i) => [i.answer?.canonical, i.gridCells])).toEqual([
      ['ROME', [[0, 0], [0, 1], [0, 2], [0, 3]]],
      ['LIMA', [[2, 1], [2, 2], [2, 3], [2, 4]]],
      ['OSLO', [[0, 1], [1, 1], [2, 1], [3, 1]]],
    ]);
    expect(doc.grid?.clues?.across?.map((c) => c.number)).toEqual([1, 3]);
    expect(doc.grid?.clues?.down?.map((c) => c.number)).toEqual([2]);
    expect(doc.grid?.cells.find((c) => c.row === 2 && c.col === 1)).toEqual({ row: 2, col: 1, answer: 'L', number: 3 });
    expect(doc.grid?.cells).toHaveLength(20);
  });

  it('keeps a clue on its word while the word starts on the same cell', () => {
    let doc = syncGrid(fixtureDoc());
    const rome = slotItemId({ row: 0, col: 0, direction: 'across' });
    doc = setClue(doc, rome, 'Capital of Italy');
    doc = setLetter(doc, 0, 3, 'A');
    const item = doc.items.find((i) => i.id === rome);
    expect(item?.prompt.text).toBe('Capital of Italy');
    expect(item?.answer?.canonical).toBe('ROMA');
    expect(doc.grid?.clues?.across?.[0]).toEqual({ number: 1, text: 'Capital of Italy', itemId: rome });
  });

  it('leaves the answer empty until every cell of the word has a letter', () => {
    const doc = setLetter(syncGrid(fixtureDoc()), 0, 2, '');
    expect(doc.items.find((i) => i.id === 'g0x0a')?.answer?.canonical).toBe('');
  });

  it('turns a block into an open cell and back', () => {
    let doc = syncGrid(fixtureDoc());
    doc = toggleBlock(doc, 0, 4);
    expect(doc.grid?.cells.find((c) => c.row === 0 && c.col === 4)?.block).toBeUndefined();
    expect(doc.items.find((i) => i.id === 'g0x0a')?.gridCells).toHaveLength(5);
    doc = toggleBlock(doc, 0, 4);
    expect(doc.grid?.cells.find((c) => c.row === 0 && c.col === 4)?.block).toBe(true);
  });

  it('keeps the size within 2 to 30 and drops cells outside it', () => {
    const doc = resizeGrid(syncGrid(fixtureDoc()), 99, 1);
    expect(doc.grid?.rows).toBe(30);
    expect(doc.grid?.cols).toBe(2);
    expect(doc.grid?.cells.every((c) => c.col < 2)).toBe(true);
  });
});
