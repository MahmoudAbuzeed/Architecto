import { useMemo, useRef, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from '@/lib/toast';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import type { GridCell } from '@/types/lamma';
import { isArabic, useEditor } from '../editor-context';
import { cellKey, GRID_MAX, GRID_MIN, resizeGrid, setClue, setLetter, toggleBlock } from '../grid';
import { Field, NumberInput, SectionTitle } from '../fields';

type Mode = 'letters' | 'blocks';

/**
 * GRID: lay out the crossword (blocks and letters); every run of two or more
 * open cells is a word with its own clue. Numbers and words follow the
 * layout, the same way the server and the app number them.
 */
export function GridForm() {
  const { doc, update, lang, readOnly } = useEditor();
  const [mode, setMode] = useState<Mode>('blocks');
  const [across, setAcross] = useState(true);
  const [busy, setBusy] = useState(false);
  const refs = useRef(new Map<string, HTMLInputElement>());
  const grid = doc.grid ?? { rows: 5, cols: 5, cells: [] };
  const rtl = isArabic(lang);

  const cells = useMemo(() => {
    const map = new Map<string, GridCell>();
    for (const c of grid.cells) map.set(cellKey(c.row, c.col), c);
    return map;
  }, [grid.cells]);

  const focus = (r: number, c: number) => refs.current.get(cellKey(r, c))?.focus();
  const step = (r: number, c: number, delta: number) => {
    for (let k = 1; k < Math.max(grid.rows, grid.cols); k++) {
      const rr = across ? r : r + delta * k;
      const cc = across ? c + delta * k : c;
      if (rr < 0 || cc < 0 || rr >= grid.rows || cc >= grid.cols) return;
      if (!cells.get(cellKey(rr, cc))?.block) return focus(rr, cc);
    }
  };

  const clueRows = (direction: 'across' | 'down') =>
    (grid.clues?.[direction] ?? []).map((clue) => {
      const item = doc.items.find((i) => i.id === clue.itemId);
      return { clue, item };
    });

  const draftClues = async () => {
    const words = doc.items
      .filter((i) => i.answer?.canonical)
      .map((i) => ({
        id: i.id,
        answer: i.answer!.canonical,
        direction: (grid.clues?.across ?? []).some((c) => c.itemId === i.id) ? ('across' as const) : ('down' as const),
      }));
    if (!words.length) {
      toast.error('Fill in some words first.');
      return;
    }
    setBusy(true);
    try {
      const res = await lammaQuizService.gridClues({ lang, words });
      const empty = new Set(doc.items.filter((i) => !i.prompt.text?.trim()).map((i) => i.id));
      const fill = res.clues.filter((c) => empty.has(c.id));
      update((d) => fill.reduce((next, c) => setClue(next, c.id, c.clue), d));
      toast.success(fill.length ? 'Clues drafted for the empty ones' : 'Every word already has a clue');
    } catch {
      // the client toasts why (503 while the AI is off)
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="gap-3 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Rows" className="w-24">
            {(id) => (
              <NumberInput id={id} min={GRID_MIN} max={GRID_MAX} value={grid.rows} onChange={(v) => v && update((d) => resizeGrid(d, v, grid.cols))} />
            )}
          </Field>
          <Field label="Columns" className="w-24">
            {(id) => (
              <NumberInput id={id} min={GRID_MIN} max={GRID_MAX} value={grid.cols} onChange={(v) => v && update((d) => resizeGrid(d, grid.rows, v))} />
            )}
          </Field>
          {!readOnly && (
            <div className="flex gap-1">
              <Button type="button" size="sm" variant={mode === 'blocks' ? 'default' : 'outline'} onClick={() => setMode('blocks')}>
                Place blocks
              </Button>
              <Button type="button" size="sm" variant={mode === 'letters' ? 'default' : 'outline'} onClick={() => setMode('letters')}>
                Type letters
              </Button>
              {mode === 'letters' && (
                <Button type="button" size="sm" variant="ghost" onClick={() => setAcross((a) => !a)}>
                  Typing {across ? (rtl ? 'across ←' : 'across →') : 'down ↓'}
                </Button>
              )}
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {mode === 'blocks'
            ? 'Click cells to black them out. Every run of two or more open cells becomes a word.'
            : 'Type the letters; the cursor moves along the word.'}
          {rtl && ' Arabic crosswords read from the right: the first column is on the right.'}
        </p>
        <div className="overflow-auto">
          <div
            dir={rtl ? 'rtl' : 'ltr'}
            className="inline-grid gap-px rounded border border-border bg-border"
            style={{ gridTemplateColumns: `repeat(${grid.cols}, 2.25rem)` }}
          >
            {Array.from({ length: grid.rows * grid.cols }, (_, n) => {
              const r = Math.floor(n / grid.cols);
              const c = n % grid.cols;
              const cell = cells.get(cellKey(r, c));
              if (cell?.block) {
                return (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Block at row ${r + 1}, column ${c + 1}`}
                    className="h-9 w-9 bg-foreground"
                    disabled={readOnly || mode !== 'blocks'}
                    onClick={() => update((d) => toggleBlock(d, r, c))}
                  />
                );
              }
              return (
                <div key={n} className="relative h-9 w-9 bg-background">
                  {cell?.number !== undefined && (
                    <span className="pointer-events-none absolute start-0.5 top-0 text-[9px] leading-none text-muted-foreground">
                      {cell.number}
                    </span>
                  )}
                  {mode === 'blocks' || readOnly ? (
                    <button
                      type="button"
                      aria-label={`Cell at row ${r + 1}, column ${c + 1}`}
                      className="flex h-full w-full items-center justify-center text-sm font-semibold"
                      disabled={readOnly}
                      onClick={() => update((d) => toggleBlock(d, r, c))}
                    >
                      {cell?.answer}
                    </button>
                  ) : (
                    <input
                      ref={(el) => {
                        if (el) refs.current.set(cellKey(r, c), el);
                        else refs.current.delete(cellKey(r, c));
                      }}
                      aria-label={`Letter at row ${r + 1}, column ${c + 1}`}
                      className="h-full w-full bg-transparent text-center text-sm font-semibold uppercase outline-none focus:bg-primary/10"
                      value={cell?.answer ?? ''}
                      maxLength={4}
                      onChange={(e) => {
                        const value = e.target.value.slice(-1);
                        update((d) => setLetter(d, r, c, value));
                        if (value) step(r, c, 1);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !cell?.answer) step(r, c, -1);
                        if (e.key === 'ArrowDown') focus(r + 1, c);
                        if (e.key === 'ArrowUp') focus(r - 1, c);
                        if (e.key === 'ArrowRight') focus(r, rtl ? c - 1 : c + 1);
                        if (e.key === 'ArrowLeft') focus(r, rtl ? c + 1 : c - 1);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <Card className="gap-3 p-4">
        <SectionTitle
          actions={
            !readOnly && (
              <Button type="button" size="sm" variant="outline" onClick={() => void draftClues()} disabled={busy}>
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Draft the empty clues
              </Button>
            )
          }
        >
          Clues ({doc.items.length} words)
        </SectionTitle>
        <div className="grid gap-4 lg:grid-cols-2">
          {(['across', 'down'] as const).map((direction) => (
            <div key={direction} className="space-y-2">
              <div className="text-xs font-semibold uppercase text-muted-foreground">{direction}</div>
              {clueRows(direction).length === 0 && <p className="text-xs text-muted-foreground">None.</p>}
              {clueRows(direction).map(({ clue, item }) => (
                <div key={clue.itemId} className="flex items-center gap-2">
                  <span className="w-6 text-end text-xs font-semibold tabular-nums">{clue.number}</span>
                  <Input
                    dir="auto"
                    className="h-8 flex-1"
                    placeholder="Clue"
                    maxLength={300}
                    value={item?.prompt.text ?? ''}
                    disabled={readOnly}
                    onChange={(e) => update((d) => setClue(d, clue.itemId, e.target.value))}
                  />
                  <span className={`w-24 truncate font-mono text-xs ${item?.answer?.canonical ? '' : 'text-destructive'}`} dir="auto">
                    {item?.answer?.canonical || 'letters missing'}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
