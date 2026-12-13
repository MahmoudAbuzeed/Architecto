import { cn } from '@/lib/utils';
import type { LevelCounts } from '@/types/lamma';
import { fmt, LEVEL_FILL, LEVEL_LABEL, LEVELS, levelTotal, pct } from './content-stats';

const describe = (levels: LevelCounts) => {
  const total = levelTotal(levels);
  return LEVELS.map((l) => `${LEVEL_LABEL[l]} ${fmt(levels[l])} (${pct(levels[l], total)})`).join(', ');
};

/**
 * One bar split by level, Easy to Hard: segments 2px apart, the ends rounded.
 * `lg` is the headline bar; the small one sits in a table row.
 */
export function LevelBar({
  levels,
  size = 'sm',
  className,
}: {
  levels: LevelCounts;
  size?: 'sm' | 'lg';
  className?: string;
}) {
  const total = levelTotal(levels);
  const height = size === 'lg' ? 'h-4' : 'h-1.5';
  if (!total) return <div className={cn('w-full rounded-full bg-muted', height, className)} />;
  const shown = LEVELS.filter((l) => levels[l] > 0);
  return (
    <div role="img" aria-label={describe(levels)} title={describe(levels)} className={cn('flex w-full gap-[2px]', height, className)}>
      {shown.map((l, i) => (
        <div
          key={l}
          style={{ width: `${(levels[l] / total) * 100}%`, background: LEVEL_FILL[l] }}
          className={cn(
            'min-w-[2px]',
            i === 0 && (size === 'lg' ? 'rounded-s-[4px]' : 'rounded-s-full'),
            i === shown.length - 1 && (size === 'lg' ? 'rounded-e-[4px]' : 'rounded-e-full'),
          )}
        />
      ))}
    </div>
  );
}

/** The levels' swatches with their counts and shares: the bar's legend and its numbers. */
export function LevelLegend({ levels, className }: { levels: LevelCounts; className?: string }) {
  const total = levelTotal(levels);
  return (
    <ul className={cn('flex flex-wrap gap-x-5 gap-y-1 text-sm', className)}>
      {LEVELS.map((l) => (
        <li key={l} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: LEVEL_FILL[l] }} aria-hidden />
          <span className="text-muted-foreground">{LEVEL_LABEL[l]}</span>
          <span className="font-semibold tabular-nums">{fmt(levels[l])}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{pct(levels[l], total)}</span>
        </li>
      ))}
    </ul>
  );
}

/** The levels' swatches alone: the key of a chart split by level. */
export function LevelKey({ className }: { className?: string }) {
  return (
    <ul className={cn('flex items-center gap-3 text-xs text-muted-foreground', className)}>
      {LEVELS.map((l) => (
        <li key={l} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: LEVEL_FILL[l] }} aria-hidden />
          {LEVEL_LABEL[l]}
        </li>
      ))}
    </ul>
  );
}
