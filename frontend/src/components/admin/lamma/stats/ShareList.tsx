import { cn } from '@/lib/utils';
import { fmt, pct } from './content-stats';

export interface ShareRow {
  key: string;
  label: string;
  value: number;
  /** Beside the label, e.g. «12 quizzes». */
  caption?: string;
}

/**
 * Parts of one whole, largest first: each row its label, a bar against the
 * largest part, the count and its share of [total]. One series, so no legend.
 */
export function ShareList({
  rows,
  total,
  unit = 'questions',
  className,
}: {
  rows: ShareRow[];
  total: number;
  unit?: string;
  className?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Nothing yet.</p>;
  return (
    <ul className={cn('space-y-2.5', className)}>
      {rows.map((r) => (
        <li key={r.key} className="space-y-1" title={`${r.label}: ${fmt(r.value)} ${unit} (${pct(r.value, total)})`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">
              {r.label}
              {r.caption && <span className="ms-2 text-xs text-muted-foreground">{r.caption}</span>}
            </span>
            <span className="shrink-0 tabular-nums">
              <span className="font-semibold">{fmt(r.value)}</span>
              <span className="ms-2 inline-block w-11 text-end text-xs text-muted-foreground">{pct(r.value, total)}</span>
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.max((r.value / max) * 100, r.value ? 1 : 0)}%`, background: 'var(--share-bar)' }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
