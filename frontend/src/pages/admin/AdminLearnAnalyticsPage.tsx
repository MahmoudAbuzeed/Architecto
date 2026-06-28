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
import { Loader2, RefreshCw, Trophy } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  ChartCard,
  HeatBar,
  HeroPanel,
  LivePulse,
  MetricCard,
  MonoCount,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
  adminChartTheme,
} from '@/components/admin/primitives';
import { PeriodSelector } from '@/components/admin/primitives/FilterBar';
import { Button } from '@/components/ui/button';
import { formatPercent } from '@/lib/admin-theme';
import { useAdminPeriod } from '@/hooks/useAdminPeriod';

interface LearnAnalytics {
  kpis: {
    activeLearners: number;
    submissions: number;
    passRate: number;
    quizAttempts: number;
    avgQuizAccuracy: number;
    avgCurrentStreak: number;
    avgLongestStreak: number;
    leaderboardAvgAccuracy: number;
  };
  topTopics: { slug: string; completions: number }[];
  streakBuckets: Record<string, number>;
  leaderboard: {
    id: string;
    totalXp: number;
    topicsCompleted: number;
    challengesSolved: number;
    quizAccuracy: number;
    currentStreak: number;
    user: { id: string; email: string; name: string | null };
  }[];
  quizByCategory: { category: string; avgAccuracy: number; attempts: number; correct: number }[];
}

export function AdminLearnAnalyticsPage() {
  const { period, setPeriod } = useAdminPeriod('30d');
  const [data, setData] = useState<LearnAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const load = (silent = false) => {
    if (!silent) setRefreshing(true);
    adminService
      .getLearnAnalytics({ period })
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

  const streakChart = Object.entries(data.streakBuckets).map(([k, v]) => ({
    bucket: k,
    learners: v,
  }));
  const quizChart = data.quizByCategory
    .filter((q) => q.attempts > 0)
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 12)
    .map((q) => ({
      category: q.category.replace(/_/g, ' ').slice(0, 14),
      accuracy: q.avgAccuracy,
      attempts: q.attempts,
    }));

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Engagement · Learn"
        title="Learn Analytics"
        description="Engagement, mastery, and pass rates across the largest module on the platform. Streak buckets and topic-completion heat reveal where learners stick or stall."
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
        <MetricCard label="Active Learners" value={data.kpis.activeLearners} highlight />
        <MetricCard label="Submissions" value={data.kpis.submissions} />
        <MetricCard
          label="Pass Rate"
          value={data.kpis.passRate}
          format={(n) => formatPercent(n, 1)}
        />
        <MetricCard label="Quiz Attempts" value={data.kpis.quizAttempts} />
        <MetricCard
          label="Quiz Accuracy"
          value={data.kpis.avgQuizAccuracy}
          format={(n) => formatPercent(n)}
          caption="period avg"
        />
        <MetricCard
          label="Avg Streak"
          value={data.kpis.avgCurrentStreak}
          format={(n) => n.toFixed(1)}
          caption="current"
        />
        <MetricCard
          label="Longest Streak"
          value={data.kpis.avgLongestStreak}
          format={(n) => n.toFixed(1)}
          caption="avg per learner"
        />
        <MetricCard
          label="Leaderboard Acc"
          value={data.kpis.leaderboardAvgAccuracy}
          format={(n) => formatPercent(n)}
          caption="cumulative"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          eyebrow="Streak Distribution · All learners"
          title="Stickiness curve"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <BarChart data={streakChart}>
              <CartesianGrid {...adminChartTheme.grid} />
              <XAxis dataKey="bucket" {...adminChartTheme.axis} />
              <YAxis {...adminChartTheme.axis} width={32} />
              <Tooltip {...adminChartTheme.tooltip} />
              <Bar dataKey="learners" radius={[3, 3, 0, 0]}>
                {streakChart.map((_, idx) => (
                  <Cell
                    key={idx}
                    fill={
                      idx === 0
                        ? adminChartTheme.colors.neutral
                        : adminChartTheme.colors.accent
                    }
                    fillOpacity={idx === 0 ? 0.5 : 0.4 + idx * 0.12}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          eyebrow="Quiz Accuracy · By category"
          title="Where learners ace, where they struggle"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <BarChart data={quizChart} layout="vertical">
              <CartesianGrid {...adminChartTheme.grid} />
              <XAxis type="number" {...adminChartTheme.axis} domain={[0, 100]} />
              <YAxis
                type="category"
                dataKey="category"
                {...adminChartTheme.axis}
                width={110}
              />
              <Tooltip
                {...adminChartTheme.tooltip}
                formatter={(value) => `${Number(value).toFixed(1)}%`}
              />
              <Bar dataKey="accuracy" radius={[0, 3, 3, 0]}>
                {quizChart.map((d, idx) => (
                  <Cell
                    key={idx}
                    fill={
                      d.accuracy >= 70
                        ? adminChartTheme.colors.success
                        : d.accuracy >= 50
                        ? adminChartTheme.colors.warning
                        : adminChartTheme.colors.danger
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4">
        <div className="space-y-3">
          <SectionHeader
            eyebrow="Top Topics · By completions"
            title="Most-finished material"
          />
          <HeatBar
            rows={data.topTopics.map((t) => ({
              key: t.slug,
              label: t.slug,
              value: t.completions,
              caption: 'learners',
            }))}
            valueLabel="completions"
            emptyMessage="No completions tracked."
          />
        </div>

        <HeroPanel className="p-7 flex flex-col justify-between min-h-[16rem]">
          <div className="space-y-2">
            <div
              className="flex items-center gap-2 text-xs font-medium text-muted-foreground"

            >
              <Trophy className="h-3 w-3 text-primary" />
              Top Learner · By total XP
            </div>
            {data.leaderboard[0] ? (
              <>
                <div className="text-base font-medium truncate">
                  {data.leaderboard[0].user.email}
                </div>
                <div className="flex items-baseline gap-2">
                  <MonoCount
                    value={data.leaderboard[0].totalXp}
                    className="text-5xl font-bold tabular-nums"
                  />
                  <span
                    className="text-xs uppercase text-muted-foreground"

                  >
                    XP
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {data.leaderboard[0].topicsCompleted} topics ·{' '}
                  {data.leaderboard[0].challengesSolved} challenges ·{' '}
                  {data.leaderboard[0].currentStreak}-day streak
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">No leaderboard data.</div>
            )}
          </div>
        </HeroPanel>
      </div>

      <div className="space-y-3">
        <SectionHeader
          eyebrow="Leaderboard · Top 20"
          title="The frontrunners"
          trailing={`${data.leaderboard.length} entries`}
        />
        <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60">
          {data.leaderboard.map((row, idx) => (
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
                {row.user.name && (
                  <div className="text-xs text-muted-foreground truncate">{row.user.name}</div>
                )}
              </div>
              <div className="text-sm tabular-nums">
                <span className="text-foreground font-semibold">
                  {row.totalXp.toLocaleString()}
                </span>{' '}
                <span className="text-xs font-medium text-muted-foreground">XP</span>
              </div>
              <div
                className="text-xs tabular-nums text-muted-foreground"

              >
                {row.topicsCompleted} topics
              </div>
              <div
                className="text-xs tabular-nums text-muted-foreground"

              >
                {row.challengesSolved} challenges
              </div>
              <div className="flex items-center gap-2">
                <StatusChip
                  tone={
                    row.quizAccuracy >= 70 ? 'green' : row.quizAccuracy >= 50 ? 'amber' : 'red'
                  }
                >
                  {row.quizAccuracy.toFixed(0)}%
                </StatusChip>
                {row.currentStreak >= 3 && (
                  <span
                    className="text-xs font-medium text-primary"

                  >
                    🔥 {row.currentStreak}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
