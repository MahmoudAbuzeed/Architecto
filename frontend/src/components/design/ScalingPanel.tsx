import type { ScalingNotes } from '@/types';
import {
  TrendingUp,
  AlertTriangle,
  Zap,
  Scale,
  Gauge,
  ArrowUpRight,
} from 'lucide-react';

interface ScalingPanelProps {
  scalingNotes: ScalingNotes;
}

export function ScalingPanel({ scalingNotes }: ScalingPanelProps) {
  if (!scalingNotes) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No scaling notes available.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Strategy hero card */}
      {scalingNotes.strategy && (
        <div className="p-5 rounded-xl bg-gradient-to-br from-blue-500/5 via-background to-violet-500/5 border border-blue-500/15">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1.5">
                Scaling Strategy
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {scalingNotes.strategy}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Metric cards row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {scalingNotes.estimatedCapacity && (
          <div className="p-4 rounded-xl border bg-gradient-to-br from-emerald-500/5 to-transparent">
            <div className="flex items-center gap-2 mb-2">
              <Gauge className="w-4 h-4 text-emerald-500" />
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Estimated Capacity
              </p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {scalingNotes.estimatedCapacity}
            </p>
          </div>
        )}

        {scalingNotes.caching && (
          <div className="p-4 rounded-xl border bg-gradient-to-br from-amber-500/5 to-transparent">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Caching Strategy
              </p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {scalingNotes.caching}
            </p>
          </div>
        )}

        {scalingNotes.loadBalancing && (
          <div className="p-4 rounded-xl border bg-gradient-to-br from-violet-500/5 to-transparent">
            <div className="flex items-center gap-2 mb-2">
              <Scale className="w-4 h-4 text-violet-500" />
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Load Balancing
              </p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {scalingNotes.loadBalancing}
            </p>
          </div>
        )}
      </div>

      {/* Bottlenecks */}
      {scalingNotes.bottlenecks?.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 overflow-hidden">
          <div className="px-4 py-3 bg-amber-500/5 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
              Potential Bottlenecks
            </p>
          </div>
          <div className="p-4 space-y-2">
            {scalingNotes.bottlenecks.map((b, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/[0.03] border border-amber-500/10"
              >
                <div className="w-6 h-6 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    {i + 1}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {b}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Growth path as timeline */}
      {scalingNotes.growthPath && (
        <div className="rounded-xl border overflow-hidden">
          <div className="px-4 py-3 bg-muted/30 flex items-center gap-2">
            <ArrowUpRight className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Growth Path (10x / 100x)</p>
          </div>
          <div className="p-4">
            <div className="relative pl-6">
              <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-gradient-to-b from-primary/50 via-primary/20 to-transparent" />
              <div className="relative">
                <div className="absolute -left-[18px] top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {scalingNotes.growthPath}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
