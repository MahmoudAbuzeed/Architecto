import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricGaugeProps {
  label: string;
  value: number | string;
  unit?: string;
  previousValue?: number;
  color?: string;
  /** Show as percentage bar */
  percentage?: number;
  /** Compact mode for inline use */
  compact?: boolean;
}

export const MetricGauge = memo(function MetricGauge({
  label,
  value,
  unit,
  previousValue,
  color = '#3b82f6',
  percentage,
  compact = false,
}: MetricGaugeProps) {
  const numValue = typeof value === 'number' ? value : parseFloat(value);
  const trend =
    previousValue !== undefined
      ? numValue > previousValue
        ? 'up'
        : numValue < previousValue
          ? 'down'
          : 'flat'
      : undefined;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-muted-foreground">{label}:</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={String(value)}
            className="text-xs font-mono font-semibold tabular-nums"
            style={{ color }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            {typeof value === 'number' ? value.toLocaleString() : value}
            {unit && <span className="text-[10px] text-muted-foreground ml-0.5">{unit}</span>}
          </motion.span>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 p-2 bg-muted/20 rounded-md border border-border/30 min-w-[100px]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
        {trend && (
          <span
            className={`${
              trend === 'up'
                ? 'text-emerald-500'
                : trend === 'down'
                  ? 'text-red-500'
                  : 'text-muted-foreground'
            }`}
          >
            {trend === 'up' && <TrendingUp className="w-3 h-3" />}
            {trend === 'down' && <TrendingDown className="w-3 h-3" />}
            {trend === 'flat' && <Minus className="w-3 h-3" />}
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={String(value)}
          className="text-sm font-mono font-bold tabular-nums"
          style={{ color }}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.15 }}
        >
          {typeof value === 'number' ? value.toLocaleString() : value}
          {unit && <span className="text-[10px] text-muted-foreground ml-1">{unit}</span>}
        </motion.div>
      </AnimatePresence>

      {percentage !== undefined && (
        <div className="h-1 bg-border rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
    </div>
  );
});
