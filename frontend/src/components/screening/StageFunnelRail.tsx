import { useTriageStore } from '@/store/screening-triage.store';
import {
  STATUS_CONFIG, PIPELINE_STAGES, REJECTED_STAGES,
  type ScreeningStatus,
} from './atoms/screening-status';

type Props = {
  counts: Record<string, number>;
  total: number;
};

export function StageFunnelRail({ counts, total }: Props) {
  const stageFilter = useTriageStore((s) => s.stageFilter);
  const setStageFilter = useTriageStore((s) => s.setStageFilter);
  const maxCount = Math.max(1, ...PIPELINE_STAGES.map((s) => counts[s] ?? 0));

  const renderRow = (stage: ScreeningStatus, isRejectedLane = false) => {
    const cfg = STATUS_CONFIG[stage];
    const count = counts[stage] ?? 0;
    const active = stageFilter === stage;
    const widthPct = isRejectedLane ? 0 : (count / maxCount) * 100;

    return (
      <li key={stage}>
        <button
          type="button"
          onClick={() => setStageFilter(active ? null : stage)}
          data-active={active}
          className="atelier-funnel-row w-full text-left"
        >
          <div className="flex flex-col gap-1 flex-1 min-w-0 pr-2">
            <span
              className={`text-xs font-medium ${active ? 'text-primary' : 'text-foreground'}`}
            >
              {cfg.label}
            </span>
            {!isRejectedLane && (
              <div className="relative h-px bg-border">
                <div
                  className="absolute left-0 top-0 transition-[width] duration-500 ease-out"
                  style={{
                    width: `${widthPct}%`,
                    height: 1.5,
                    top: -0.25,
                    background: active ? 'var(--primary)' : 'var(--muted-foreground)',
                  }}
                />
              </div>
            )}
          </div>
          <span
            className={`atelier-numeric text-sm shrink-0 ${
              active ? 'text-primary font-semibold' : isRejectedLane ? 'text-destructive' : 'text-foreground font-medium'
            }`}
          >
            {count}
          </span>
        </button>
      </li>
    );
  };

  return (
    <nav aria-label="Pipeline funnel" className="space-y-4">
      <header className="space-y-1">
        <h2 className="text-base font-semibold tracking-tight">Pipeline</h2>
        <p className="text-xs text-muted-foreground">
          {total} candidate{total === 1 ? '' : 's'} in the funnel
        </p>
      </header>

      <ul className="space-y-0">
        {PIPELINE_STAGES.map((s) => renderRow(s))}
      </ul>

      <div className="pt-1">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
          Rejected
        </p>
        <ul className="space-y-0">
          {REJECTED_STAGES.map((s) => renderRow(s, true))}
        </ul>
      </div>

      {stageFilter && (
        <button
          onClick={() => setStageFilter(null)}
          className="text-xs text-primary hover:underline"
        >
          Clear stage filter
        </button>
      )}
    </nav>
  );
}
