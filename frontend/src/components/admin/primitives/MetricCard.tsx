import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { deltaPercent } from '@/lib/admin-theme';
import { MonoCount } from './MonoCount';
import { SparkLine } from './SparkLine';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  value: number;
  format?: (n: number) => string;
  unit?: string;
  caption?: string;
  previous?: number;
  spark?: number[];
  invertDelta?: boolean; // for cost metrics where down = good
  icon?: ReactNode;
  highlight?: boolean;
}

export function MetricCard({
  label,
  value,
  format,
  unit,
  caption,
  previous,
  spark,
  invertDelta,
  icon,
  highlight,
}: Props) {
  const delta = previous !== undefined ? deltaPercent(value, previous) : null;
  const deltaPositive = delta !== null && delta > 0;
  const deltaNeutral = delta !== null && Math.abs(delta) < 0.5;
  const deltaIsGood = invertDelta ? !deltaPositive : deltaPositive;

  const deltaColor =
    delta === null || deltaNeutral
      ? 'text-muted-foreground'
      : deltaIsGood
      ? 'text-emerald-600 dark:text-emerald-400'
      : 'text-red-600 dark:text-red-400';

  const Icon = deltaNeutral ? Minus : deltaPositive ? ArrowUp : ArrowDown;

  return (
    <Card
      className={cn(
        'p-4 flex flex-col gap-3',
        highlight && 'ring-1 ring-primary/30',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs text-muted-foreground">{label}</div>
        {icon && <span className="text-muted-foreground/70">{icon}</span>}
      </div>

      <div className="flex items-baseline gap-1.5">
        <MonoCount
          value={value}
          format={format}
          className={cn(
            'text-3xl font-bold tracking-tight',
            highlight ? 'text-primary' : 'text-foreground',
          )}
        />
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </div>

      <div className="flex items-end justify-between gap-2 mt-auto">
        <div className="space-y-0.5 min-w-0">
          {delta !== null && (
            <div className={cn('flex items-center gap-1 text-xs', deltaColor)}>
              <Icon className="h-3 w-3" />
              <span className="tabular-nums">
                {deltaNeutral ? '0.0' : Math.abs(delta).toFixed(1)}%
              </span>
              <span className="text-muted-foreground/70">vs prev</span>
            </div>
          )}
          {caption && (
            <div className="text-xs text-muted-foreground truncate">{caption}</div>
          )}
        </div>
        {spark && spark.length > 1 && (
          <SparkLine
            data={spark}
            width={80}
            height={28}
            className={highlight ? 'text-primary' : 'text-muted-foreground/60'}
          />
        )}
      </div>
    </Card>
  );
}
