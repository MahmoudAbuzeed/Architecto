import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, RefreshCw } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  HeroPanel,
  LivePulse,
  MetricCard,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
  statusToTone,
} from '@/components/admin/primitives';
import { PeriodSelector } from '@/components/admin/primitives/FilterBar';
import { Button } from '@/components/ui/button';
import { formatPercent, formatRelativeTerse } from '@/lib/admin-theme';
import { useAdminPeriod } from '@/hooks/useAdminPeriod';

interface ScreeningOverview {
  candidatesByStatus: Record<string, number>;
  batchesByStatus: Record<string, number>;
  recentBatches: {
    id: string;
    title: string;
    status: string;
    deadline: string | null;
    createdAt: string;
    blueprint: { title: string; role: string; level: string };
    team: { id: string; name: string; slug: string };
    _count: { candidates: number };
  }[];
  recentCandidates: {
    id: string;
    candidateName: string;
    candidateEmail: string;
    status: string;
    overallScore: number | null;
    recommendation: string | null;
    createdAt: string;
    completedAt: string | null;
    blueprint: { title: string };
    team: { name: string };
  }[];
  avgScores: { overall: number; cvFit: number; quiz: number };
}

const FUNNEL_STAGES = [
  'PENDING',
  'CV_REVIEW',
  'INTERVIEWING',
  'EVALUATING',
  'COMPLETED',
] as const;

export function AdminScreeningPage() {
  const { period, setPeriod } = useAdminPeriod('30d');
  const [data, setData] = useState<ScreeningOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const load = (silent = false) => {
    if (!silent) setRefreshing(true);
    adminService
      .getScreeningOverview({ period })
      .then((d) => {
        setData(d);
        setSyncedAt(Date.now());
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  if (loading || !data) return <PageLoader />;

  const totalCandidates = Object.values(data.candidatesByStatus).reduce((a, b) => a + b, 0);
  const completedCount = data.candidatesByStatus['COMPLETED'] ?? 0;
  const completionRate = totalCandidates > 0 ? (completedCount / totalCandidates) * 100 : 0;

  const maxStage = Math.max(1, ...FUNNEL_STAGES.map((s) => data.candidatesByStatus[s] ?? 0));

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Teams & Screening · Pipeline"
        title="Screening Pipeline"
        description="Live view of candidate screening across every team. See where candidates pile up, average scores by stage, and conversion through the funnel."
        actions={
          <>
            <LivePulse syncedAt={syncedAt} />
            <PeriodSelector value={period} onChange={setPeriod} />
            <Button
              size="sm"
              variant="outline"
              onClick={() => load()}
              disabled={refreshing}
              className="gap-1.5"
            >
              {refreshing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span className="text-xs uppercase">
                Sync
              </span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Candidates" value={totalCandidates} />
        <MetricCard label="Completed" value={completedCount} />
        <MetricCard
          label="Completion"
          value={completionRate}
          format={(n) => formatPercent(n)}
          highlight
        />
        <MetricCard
          label="Avg Score"
          value={data.avgScores.overall}
          format={(n) => n.toFixed(1)}
        />
      </div>

      {/* Funnel */}
      <HeroPanel className="p-7">
        <div
          className="text-xs font-medium text-muted-foreground mb-4"

        >
          Funnel · Period
        </div>
        <div className="grid grid-cols-5 gap-2">
          {FUNNEL_STAGES.map((stage, idx) => {
            const value = data.candidatesByStatus[stage] ?? 0;
            const ratio = value / maxStage;
            return (
              <div key={stage} className="space-y-2">
                <div
                  className="text-xs text-muted-foreground/80"

                >
                  {String(idx + 1).padStart(2, '0')} · {stage.replace('_', ' ')}
                </div>
                <div
                  className="relative h-24 bg-muted/30 rounded-md overflow-hidden border border-border"
                  title={`${value} candidates`}
                >
                  <div
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary to-primary/70 transition-all"
                    style={{ height: `${Math.max(4, ratio * 100)}%`, opacity: 0.55 + ratio * 0.45 }}
                  />
                  <div
                    className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tabular-nums"

                  >
                    {value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </HeroPanel>

      {/* Avg score breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <MetricCard
          label="CV Fit"
          value={data.avgScores.cvFit}
          format={(n) => n.toFixed(1)}
          caption="avg out of 100"
        />
        <MetricCard
          label="Quiz Score"
          value={data.avgScores.quiz}
          format={(n) => n.toFixed(1)}
          caption="avg out of 100"
        />
        <MetricCard
          label="Overall"
          value={data.avgScores.overall}
          format={(n) => n.toFixed(1)}
          caption="composite"
          highlight
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <SectionHeader
            eyebrow="Batches · Recent 25"
            title="Active screening batches"
          />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60 max-h-[40rem] overflow-y-auto">
            {data.recentBatches.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                No batches yet.
              </div>
            ) : (
              data.recentBatches.map((b) => (
                <div key={b.id} className="px-4 py-3 hover:bg-muted/30 transition-colors space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusChip tone={statusToTone(b.status)}>{b.status}</StatusChip>
                    <span className="text-sm font-medium flex-1 truncate">{b.title}</span>
                    <span
                      className="text-xs tabular-nums text-muted-foreground"

                    >
                      {b._count.candidates} cands
                    </span>
                  </div>
                  <div
                    className="text-xs text-muted-foreground flex items-center gap-2"

                  >
                    <Link
                      to={`/admin/teams/${b.team.id}`}
                      className="hover:text-foreground"
                    >
                      {b.team.name}
                    </Link>
                    <span>·</span>
                    <span>
                      {b.blueprint.title} · {b.blueprint.role}
                    </span>
                    <span className="ml-auto">{formatRelativeTerse(b.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-3">
          <SectionHeader eyebrow="Candidates · Recent 30" title="Latest pipeline" />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60 max-h-[40rem] overflow-y-auto">
            {data.recentCandidates.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                No candidate screenings yet.
              </div>
            ) : (
              data.recentCandidates.map((c) => (
                <div key={c.id} className="px-4 py-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusChip tone={statusToTone(c.status)}>{c.status}</StatusChip>
                    <span className="text-sm font-medium flex-1 truncate">
                      {c.candidateName}
                    </span>
                    {c.overallScore !== null && (
                      <span
                        className="text-sm tabular-nums font-semibold text-primary"

                      >
                        {c.overallScore.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div
                    className="text-xs text-muted-foreground flex items-center gap-2"

                  >
                    <span className="truncate">{c.candidateEmail}</span>
                    <span>·</span>
                    <span className="truncate">{c.team.name}</span>
                    <span className="ml-auto">{formatRelativeTerse(c.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
