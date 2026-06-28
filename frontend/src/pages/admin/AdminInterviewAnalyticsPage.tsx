import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Loader2, RefreshCw } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  ChartCard,
  HeatBar,
  LivePulse,
  MetricCard,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
  adminChartTheme,
} from '@/components/admin/primitives';
import { PeriodSelector } from '@/components/admin/primitives/FilterBar';
import { Button } from '@/components/ui/button';

import { useAdminPeriod } from '@/hooks/useAdminPeriod';

interface InterviewAnalytics {
  kpis: {
    totalInterviews: number;
    totalMockInterviews: number;
    avgScore: number;
    bestScore: number;
    avgDurationSeconds: number;
  };
  scoreBuckets: Record<string, number>;
  topQuestions: { slug: string; attempts: number; avgScore: number }[];
  phaseAnalytics: { phaseType: string; status: string; count: number; avgScore: number }[];
  byRole: { role: string; status: string; count: number; avgScore: number }[];
  leaderboard: {
    id: string;
    averageScore: number;
    bestScore: number;
    totalInterviews: number;
    currentStreak: number;
    user: { id: string; email: string; name: string | null };
  }[];
}

export function AdminInterviewAnalyticsPage() {
  const { period, setPeriod } = useAdminPeriod('30d');
  const [data, setData] = useState<InterviewAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const load = (silent = false) => {
    if (!silent) setRefreshing(true);
    adminService
      .getInterviewAnalytics({ period })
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

  // Score histogram
  const scoreChart = Object.entries(data.scoreBuckets).map(([k, v]) => ({
    bucket: k,
    count: v,
  }));

  // Aggregate phase scores by type (combine completed + in-progress)
  const phaseAgg = new Map<string, { total: number; weighted: number }>();
  for (const p of data.phaseAnalytics) {
    const cur = phaseAgg.get(p.phaseType) ?? { total: 0, weighted: 0 };
    cur.total += p.count;
    cur.weighted += p.avgScore * p.count;
    phaseAgg.set(p.phaseType, cur);
  }
  const phaseChart = Array.from(phaseAgg.entries()).map(([type, agg]) => ({
    phase: type.replace(/_/g, ' '),
    avgScore: agg.total > 0 ? agg.weighted / agg.total : 0,
    attempts: agg.total,
  }));

  // Aggregate role data
  const roleAgg = new Map<string, { total: number; weighted: number }>();
  for (const r of data.byRole) {
    const cur = roleAgg.get(r.role) ?? { total: 0, weighted: 0 };
    cur.total += r.count;
    cur.weighted += r.avgScore * r.count;
    roleAgg.set(r.role, cur);
  }
  const topRoles = Array.from(roleAgg.entries())
    .map(([role, agg]) => ({
      role: role.replace(/_/g, ' '),
      attempts: agg.total,
      avgScore: agg.total > 0 ? agg.weighted / agg.total : 0,
    }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 8);

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Engagement · Interview"
        title="Interview Analytics"
        description="Score distributions, per-question difficulty, and mock-interview phase performance. Identify questions that grade harshly or roles that underperform."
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

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <MetricCard label="Interviews" value={data.kpis.totalInterviews} />
        <MetricCard label="Mock Sessions" value={data.kpis.totalMockInterviews} />
        <MetricCard
          label="Avg Score"
          value={data.kpis.avgScore}
          format={(n) => n.toFixed(1)}
          highlight
        />
        <MetricCard
          label="Best Score"
          value={data.kpis.bestScore}
          format={(n) => n.toFixed(1)}
        />
        <MetricCard
          label="Avg Duration"
          value={Math.round(data.kpis.avgDurationSeconds / 60)}
          unit="min"
          format={(n) => n.toString()}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          eyebrow="Score Distribution · All interviews"
          title="Where candidates land"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <BarChart data={scoreChart}>
              <CartesianGrid {...adminChartTheme.grid} />
              <XAxis dataKey="bucket" {...adminChartTheme.axis} />
              <YAxis {...adminChartTheme.axis} width={32} />
              <Tooltip {...adminChartTheme.tooltip} />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {scoreChart.map((d, idx) => {
                  const tone = idx <= 1
                    ? adminChartTheme.colors.danger
                    : idx === 2
                    ? adminChartTheme.colors.warning
                    : adminChartTheme.colors.success;
                  return <Cell key={d.bucket} fill={tone} fillOpacity={0.75} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          eyebrow="Mock Interview Phases · Avg score"
          title="Where the gap is"
        >
          {phaseChart.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              No mock interview data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={phaseChart} layout="vertical">
                <CartesianGrid {...adminChartTheme.grid} />
                <XAxis type="number" {...adminChartTheme.axis} domain={[0, 100]} />
                <YAxis
                  type="category"
                  dataKey="phase"
                  {...adminChartTheme.axis}
                  width={140}
                />
                <Tooltip
                  {...adminChartTheme.tooltip}
                  formatter={(value) => Number(value).toFixed(1)}
                />
                <Bar dataKey="avgScore" radius={[0, 3, 3, 0]}>
                  {phaseChart.map((d, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        d.avgScore >= 70
                          ? adminChartTheme.colors.success
                          : d.avgScore >= 50
                          ? adminChartTheme.colors.warning
                          : adminChartTheme.colors.danger
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <SectionHeader
            eyebrow="Hot Questions · By attempts"
            title="Most-attempted prompts"
          />
          <HeatBar
            rows={data.topQuestions.map((q) => ({
              key: q.slug,
              label: q.slug,
              value: q.attempts,
              caption: `avg ${q.avgScore.toFixed(0)}`,
            }))}
            valueLabel="attempts"
            emptyMessage="No interview attempts in period."
          />
        </div>

        <div className="space-y-3">
          <SectionHeader eyebrow="By Role · Mock interview" title="Role popularity" />
          <HeatBar
            rows={topRoles.map((r) => ({
              key: r.role,
              label: r.role,
              value: r.attempts,
              caption: `avg ${r.avgScore.toFixed(0)}`,
            }))}
            valueLabel="attempts"
            emptyMessage="No mock interview attempts yet."
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionHeader
          eyebrow="Leaderboard · Top 20 by avg score"
          title="Sharpest interviewees"
          trailing={`${data.leaderboard.length} entries`}
        />
        <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60">
          {data.leaderboard.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-muted-foreground">
              No leaderboard entries yet.
            </div>
          ) : (
            data.leaderboard.map((row, idx) => (
              <div
                key={row.id}
                className="px-4 py-3 grid items-center gap-3 hover:bg-muted/30 transition-colors"
                style={{ gridTemplateColumns: '2.5rem minmax(12rem,2fr) 1fr 1fr 1fr 1fr' }}
              >
                <span
                  className="text-xs tabular-nums text-muted-foreground"

                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{row.user.email}</div>
                </div>
                <div className="text-sm tabular-nums">
                  <span className="text-foreground font-semibold">
                    {row.averageScore.toFixed(1)}
                  </span>{' '}
                  <span className="text-xs font-medium text-muted-foreground">avg</span>
                </div>
                <div
                  className="text-xs tabular-nums text-muted-foreground"

                >
                  Best: {row.bestScore.toFixed(1)}
                </div>
                <div
                  className="text-xs tabular-nums text-muted-foreground"

                >
                  {row.totalInterviews} done
                </div>
                <div className="flex items-center gap-2">
                  {row.currentStreak >= 3 ? (
                    <StatusChip tone="orange">🔥 {row.currentStreak}</StatusChip>
                  ) : (
                    <span
                      className="text-xs text-muted-foreground"

                    >
                      streak {row.currentStreak}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
