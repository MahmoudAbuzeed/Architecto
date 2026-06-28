import { useEffect, useState } from 'react';
import { analyticsService, type FunnelStep } from '@/services/analytics';
import type { AdminPeriod } from '@/lib/admin-theme';
import { ChartCard, MonoCount } from '@/components/admin/primitives';

const PERIOD_DAYS: Record<AdminPeriod, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: 3650,
};

const STEP_LABELS: Record<string, string> = {
  free_design_used: 'Free design used',
  value_reveal_shown: 'Value reveal shown',
  value_reveal_cta_clicked: 'Value reveal CTA clicked',
  upgrade_modal_shown: 'Upgrade modal shown',
  pricing_viewed: 'Pricing viewed',
  checkout_started: 'Checkout started',
  subscription_activated: 'Subscribed (converted)',
};

export function ConversionFunnelCard({ period }: { period: AdminPeriod }) {
  const [steps, setSteps] = useState<FunnelStep[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    analyticsService
      .getFunnel(PERIOD_DAYS[period])
      .then((r) => {
        if (!cancelled) setSteps(r.steps);
      })
      .catch(() => {
        if (!cancelled) setSteps([]);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  const top = steps && steps.length ? steps[0].count : 0;

  return (
    <ChartCard
      eyebrow="Free → Paid · Funnel"
      title="Conversion funnel"
      trailing={period}
      height={320}
    >
      {!steps ? (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          Loading…
        </div>
      ) : steps.every((s) => s.count === 0) ? (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          No funnel events recorded in this window yet.
        </div>
      ) : (
        <div className="flex h-full flex-col justify-center gap-2 px-3">
          {steps.map((s, idx) => {
            const width = top > 0 ? Math.max((s.count / top) * 100, 2) : 0;
            return (
              <div key={s.type} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-foreground">
                    {STEP_LABELS[s.type] ?? s.type}
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {idx > 0 && (
                      <span className="font-mono">
                        {(s.rate * 100).toFixed(0)}%
                      </span>
                    )}
                    <MonoCount value={s.count} className="text-foreground" />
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
