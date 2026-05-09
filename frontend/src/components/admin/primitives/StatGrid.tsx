import type { ReactNode } from 'react';
import { MonoCount } from './MonoCount';
import { cn } from '@/lib/utils';

interface StatCellProps {
  label: string;
  value: number;
  unit?: string;
  caption?: string;
  highlight?: boolean;
  format?: (n: number) => string;
}

export function StatCell({ label, value, unit, caption, highlight, format }: StatCellProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 px-5 py-4',
        highlight && 'bg-primary/5',
      )}
    >
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <MonoCount
          value={value}
          format={format}
          className={cn(
            'text-2xl font-semibold',
            highlight ? 'text-primary' : 'text-foreground',
          )}
        />
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </div>
      {caption && <div className="text-xs text-muted-foreground">{caption}</div>}
    </div>
  );
}

interface StatGridProps {
  children: ReactNode;
  cols?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function StatGrid({ children, cols = 3, className }: StatGridProps) {
  const colClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  }[cols];

  return (
    <div
      className={cn(
        'grid divide-x divide-y md:divide-y-0 divide-border border border-border rounded-lg overflow-hidden bg-card',
        colClass,
        className,
      )}
    >
      {children}
    </div>
  );
}
