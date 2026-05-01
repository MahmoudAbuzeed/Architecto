import { useMemo } from 'react';
import { useTriageStore } from '@/store/screening-triage.store';
import { SparklineBars } from './atoms/SparklineBars';
import { HairlineRule } from './atoms/HairlineRule';
import type { CandidateScreening } from '@/services/screening.service';
import { ChevronsRight, ChevronsLeft } from 'lucide-react';

type Props = {
  candidates: CandidateScreening[];
};

export function TriageRail({ candidates }: Props) {
  const collapsed = useTriageStore((s) => s.triageRailCollapsed);
  const toggle = useTriageStore((s) => s.toggleTriageRail);
  const openDrawer = useTriageStore((s) => s.openDrawer);
  const setStageFilter = useTriageStore((s) => s.setStageFilter);

  const stats = useMemo(() => {
    const needsAction = candidates.filter((c) =>
      ['PENDING', 'COMPLETED', 'HUMAN_REVIEW'].includes(c.status),
    );
    const cvScores = candidates
      .map((c) => c.cvFitScore)
      .filter((s): s is number => typeof s === 'number');
    const overallScores = candidates
      .map((c) => c.overallScore)
      .filter((s): s is number => typeof s === 'number');
    const integrityFlags = candidates.filter((c) => {
      const r = c.report as { integrityVerdict?: string } | null;
      const v = (r?.integrityVerdict || '').toUpperCase();
      return v && !v.includes('CLEAN') && !v.includes('GOOD');
    });
    return { needsAction, cvScores, overallScores, integrityFlags };
  }, [candidates]);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={toggle}
        className="sticky top-20 flex flex-col items-center gap-2 px-2 py-3 atelier-btn-ghost rounded-sm"
        aria-label="Expand triage rail"
      >
        <ChevronsLeft className="h-4 w-4" />
        <span
          className="atelier-smallcaps text-[10px] [writing-mode:vertical-rl]"
          style={{ color: 'var(--atelier-ink-soft)' }}
        >
          Triage Rail
        </span>
      </button>
    );
  }

  return (
    <aside className="sticky top-20 space-y-5 pb-8">
      <header className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold tracking-tight">Overview</h3>
        <button
          type="button"
          onClick={toggle}
          aria-label="Collapse triage rail"
          className="p-1 rounded hover:bg-muted text-muted-foreground"
        >
          <ChevronsRight className="h-3.5 w-3.5" />
        </button>
      </header>

      {/* Today */}
      <section className="space-y-2">
        <p
          className="text-[10px] uppercase tracking-widest text-muted-foreground"
        >
          Awaiting your call
        </p>
        <button
          type="button"
          onClick={() => setStageFilter(null)}
          className="w-full text-left"
        >
          <span className="atelier-numeric text-3xl font-semibold text-primary">
            {stats.needsAction.length}
          </span>
          <span className="ml-2 text-xs text-muted-foreground">
            need action
          </span>
        </button>

        {stats.needsAction.slice(0, 4).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => openDrawer(c.id)}
            className="block w-full text-left text-xs py-1 hover:text-primary transition-colors"
          >
            <span className="font-medium">{c.candidateName}</span>
            <span className="text-[10px] ml-1 text-muted-foreground">
              · {c.status.toLowerCase().replace(/_/g, ' ')}
            </span>
          </button>
        ))}
      </section>

      <HairlineRule />

      {/* Score distribution */}
      <section className="space-y-2">
        <p
          className="text-[10px] uppercase tracking-widest text-muted-foreground"
        >
          Score distribution
        </p>
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[10px] text-muted-foreground">CV fit</span>
            <SparklineBars values={stats.cvScores} tone="ochre" width={140} height={28} ariaLabel="CV fit score distribution" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-[10px] text-muted-foreground">Interview</span>
            <SparklineBars values={stats.overallScores} tone="sage" width={140} height={28} ariaLabel="Interview score distribution" />
          </div>
        </div>
      </section>

      <HairlineRule />

      {/* Integrity */}
      <section className="space-y-2">
        <p
          className="text-[10px] uppercase tracking-widest text-muted-foreground"
        >
          Integrity flags
        </p>
        <div className="flex items-baseline gap-3">
          <span
            className="atelier-numeric text-3xl font-semibold"
            style={{
              color: stats.integrityFlags.length > 0 ? 'var(--destructive)' : 'var(--atelier-sage)',
            }}
          >
            {stats.integrityFlags.length}
          </span>
          <span className="text-xs text-muted-foreground">
            {stats.integrityFlags.length === 0 ? 'all clean' : 'flagged'}
          </span>
        </div>
        {stats.integrityFlags.slice(0, 3).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => openDrawer(c.id)}
            className="block w-full text-left text-xs py-1 text-destructive hover:underline"
          >
            <span className="font-medium">{c.candidateName}</span>
          </button>
        ))}
      </section>
    </aside>
  );
}
