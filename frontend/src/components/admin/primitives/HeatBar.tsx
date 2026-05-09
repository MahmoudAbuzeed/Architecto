import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Row {
  key: string;
  label: string;
  value: number;
  caption?: string;
  hint?: string;
}

interface Props {
  rows: Row[];
  onSelect?: (key: string) => void;
  emptyMessage?: string;
  valueLabel?: string;
  className?: string;
}

export function HeatBar({
  rows,
  onSelect,
  emptyMessage = 'No data yet.',
  valueLabel = 'count',
  className,
}: Props) {
  const max = Math.max(1, ...rows.map((r) => r.value));

  if (rows.length === 0) {
    return (
      <div className="border border-dashed border-border rounded-lg py-12 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)}>
      {rows.map((row, idx) => {
        const ratio = row.value / max;
        const Tag = onSelect ? motion.button : motion.div;
        return (
          <Tag
            key={row.key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.04, duration: 0.4, ease: 'easeOut' }}
            onClick={onSelect ? () => onSelect(row.key) : undefined}
            className={cn(
              'group w-full text-left grid items-center gap-3 px-2 py-2.5 rounded-md transition-colors',
              onSelect && 'hover:bg-muted cursor-pointer',
            )}
            style={{ gridTemplateColumns: '2rem minmax(10rem, 1fr) 1fr auto' }}
          >
            <span className="text-xs tabular-nums text-muted-foreground">
              {String(idx + 1).padStart(2, '0')}
            </span>

            <span className="text-sm font-medium truncate">
              {row.label}
              {row.hint && (
                <span className="ml-2 text-xs text-muted-foreground">{row.hint}</span>
              )}
            </span>

            <div className="relative h-5 rounded-md bg-muted overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${ratio * 100}%` }}
                transition={{ delay: 0.1 + idx * 0.04, duration: 0.7, ease: 'easeOut' }}
                style={{ opacity: 0.55 + ratio * 0.45 }}
              />
            </div>

            <div className="flex items-baseline gap-2 pl-2">
              <span className="text-sm tabular-nums font-semibold">
                {row.value.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">
                {row.caption ?? valueLabel}
              </span>
              {onSelect && (
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/0 group-hover:text-foreground transition-colors" />
              )}
            </div>
          </Tag>
        );
      })}
    </div>
  );
}
