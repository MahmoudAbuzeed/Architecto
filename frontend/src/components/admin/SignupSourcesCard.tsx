import { useEffect, useState } from 'react';
import { analyticsService, type SourceRow } from '@/services/analytics';
import type { AdminPeriod } from '@/lib/admin-theme';
import { ChartCard, MonoCount } from '@/components/admin/primitives';

const PERIOD_DAYS: Record<AdminPeriod, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: 3650,
};

export function SignupSourcesCard({ period }: { period: AdminPeriod }) {
  const [sources, setSources] = useState<SourceRow[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    analyticsService
      .getSources(PERIOD_DAYS[period])
      .then((r) => {
        if (!cancelled) setSources(r.sources);
      })
      .catch(() => {
        if (!cancelled) setSources([]);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  const top = sources && sources.length ? sources[0].signups : 0;

  return (
    <ChartCard
      eyebrow="Acquisition · Attribution"
      title="Signups by source"
      trailing={period}
      height={320}
    >
      {!sources ? (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          Loading…
        </div>
      ) : sources.length === 0 ? (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          No signups recorded in this window yet.
        </div>
      ) : (
        <div className="flex h-full flex-col justify-center gap-2 overflow-y-auto px-3">
          {sources.slice(0, 8).map((s) => {
            const width = top > 0 ? Math.max((s.signups / top) * 100, 2) : 0;
            return (
              <div key={s.source} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-foreground">{s.source}</span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="font-mono">{s.conversions} paid</span>
                    <MonoCount value={s.signups} className="text-foreground" />
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
}
