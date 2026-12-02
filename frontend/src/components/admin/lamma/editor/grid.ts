import type { DocItem, GridCell, GridClue, QuizDoc } from '@/types/lamma';

export const GRID_MIN = 2;
export const GRID_MAX = 30;

export interface GridSlot {
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  length: number;
  cells: Array<[number, number]>;
}

export const cellKey = (row: number, col: number) => `${row},${col}`;

/**
 * Crossword numbering, the same rule as the server's `/studio/grid/slots`: a
 * cell gets a number when it starts an across or a down run of at least two
 * open cells, in reading order.
 */
export function gridSlots(rows: number, cols: number, blocked: ReadonlySet<string>) {
  const open = (r: number, c: number) =>
    r >= 0 && c >= 0 && r < rows && c < cols && !blocked.has(cellKey(r, c));
  const numbers: Array<{ row: number; col: number; number: number }> = [];
  const slots: GridSlot[] = [];
  let next = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!open(r, c)) continue;
      const startsAcross = !open(r, c - 1) && open(r, c + 1);
      const startsDown = !open(r - 1, c) && open(r + 1, c);
      if (!startsAcross && !startsDown) continue;
      const number = next++;
      numbers.push({ row: r, col: c, number });
      if (startsAcross) {
        const run: Array<[number, number]> = [];
        for (let cc = c; open(r, cc); cc++) run.push([r, cc]);
        slots.push({ number, direction: 'across', row: r, col: c, length: run.length, cells: run });
      }
      if (startsDown) {
        const run: Array<[number, number]> = [];
        for (let rr = r; open(rr, c); rr++) run.push([rr, c]);
        slots.push({ number, direction: 'down', row: r, col: c, length: run.length, cells: run });
      }
    }
  }
  return { numbers, slots };
}

/** The item behind a word keeps its id (and clue) while the word starts on the same cell. */
export const slotItemId = (slot: Pick<GridSlot, 'row' | 'col' | 'direction'>) =>
  `g${slot.row}x${slot.col}${slot.direction === 'across' ? 'a' : 'd'}`;

const clamp = (n: number) => Math.min(GRID_MAX, Math.max(GRID_MIN, Math.round(n) || GRID_MIN));

/**
 * Rebuilds everything a crossword derives from its cells: numbers, one item per
 * word (answer = its letters, gridCells = its cells) and the clue lists. Clue
 * text lives in each item's prompt.
 */
export function syncGrid(doc: QuizDoc): QuizDoc {
  const source = doc.grid ?? { rows: 5, cols: 5, cells: [] };
  const rows = clamp(source.rows);
  const cols = clamp(source.cols);
  const byKey = new Map<string, GridCell>();
  for (const c of source.cells) {
    if (c.row < rows && c.col < cols) byKey.set(cellKey(c.row, c.col), c);
  }
  const blocked = new Set([...byKey.values()].filter((c) => c.block).map((c) => cellKey(c.row, c.col)));
  const { numbers, slots } = gridSlots(rows, cols, blocked);
  const numberAt = new Map(numbers.map((n) => [cellKey(n.row, n.col), n.number]));

  const cells: GridCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = cellKey(r, c);
      if (blocked.has(key)) {
        cells.push({ row: r, col: c, block: true });
        continue;
      }
      const cell: GridCell = { row: r, col: c };
      const letter = byKey.get(key)?.answer?.trim();
      if (letter) cell.answer = letter.slice(0, 4);
      const n = numberAt.get(key);
      if (n !== undefined) cell.number = n;
      cells.push(cell);
    }
  }
  const letterAt = new Map(cells.filter((c) => c.answer).map((c) => [cellKey(c.row, c.col), c.answer!]));

  const previous = new Map(doc.items.map((i) => [i.id, i]));
  const ordered = [
    ...slots.filter((s) => s.direction === 'across'),
    ...slots.filter((s) => s.direction === 'down'),
  ];
  const across: GridClue[] = [];
  const down: GridClue[] = [];
  const items: DocItem[] = ordered.map((slot) => {
    const id = slotItemId(slot);
    const old = previous.get(id);
    const letters = slot.cells.map(([r, c]) => letterAt.get(cellKey(r, c)) ?? '');
    const canonical = letters.every(Boolean) ? letters.join('') : '';
    const item: DocItem = {
      ...old,
      id,
      prompt: old?.prompt ?? { kind: 'text', text: '' },
      input: { kind: 'typed' },
      answer: { ...old?.answer, canonical, aliases: old?.answer?.aliases ?? [] },
      gridCells: slot.cells,
    };
    (slot.direction === 'across' ? across : down).push({
      number: slot.number,
      text: item.prompt.text ?? '',
      itemId: id,
    });
    return item;
  });

  return { ...doc, grid: { rows, cols, cells, clues: { across, down } }, items };
}

/** Flips a cell between open and block; a blocked cell loses its letter. */
export function toggleBlock(doc: QuizDoc, row: number, col: number): QuizDoc {
  const grid = doc.grid ?? { rows: 5, cols: 5, cells: [] };
  const key = cellKey(row, col);
  const existing = grid.cells.find((c) => cellKey(c.row, c.col) === key);
  const others = grid.cells.filter((c) => cellKey(c.row, c.col) !== key);
  const next: GridCell = existing?.block ? { row, col } : { row, col, block: true };
  return syncGrid({ ...doc, grid: { ...grid, cells: [...others, next] } });
}

/** Sets (or clears, with '') the letter in an open cell. */
export function setLetter(doc: QuizDoc, row: number, col: number, letter: string): QuizDoc {
  const grid = doc.grid ?? { rows: 5, cols: 5, cells: [] };
  const key = cellKey(row, col);
  const cells = grid.cells.filter((c) => cellKey(c.row, c.col) !== key);
  const value = letter.trim().slice(0, 4);
  cells.push(value ? { row, col, answer: value } : { row, col });
  return syncGrid({ ...doc, grid: { ...grid, cells } });
}

export function resizeGrid(doc: QuizDoc, rows: number, cols: number): QuizDoc {
  const grid = doc.grid ?? { rows: 5, cols: 5, cells: [] };
  return syncGrid({ ...doc, grid: { ...grid, rows: clamp(rows), cols: clamp(cols) } });
}

/** Writes a clue into its word's item; syncGrid copies it into the clue lists. */
export function setClue(doc: QuizDoc, itemId: string, text: string): QuizDoc {
  return syncGrid({
    ...doc,
    items: doc.items.map((i) =>
      i.id === itemId ? { ...i, prompt: { ...i.prompt, kind: 'text', text } } : i,
    ),
  });
}
