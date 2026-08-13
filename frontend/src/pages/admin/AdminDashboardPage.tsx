import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ActivityIcon,
  Building2Icon,
  CreditCardIcon,
  Loader2,
  RefreshCw,
  TrendingUpIcon,
  UsersIcon,
  ZapIcon,
} from 'lucide-react';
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
  chartPalette,
} from '@/components/admin/primitives';
import { PeriodSelector } from '@/components/admin/primitives/FilterBar';
import { ConversionFunnelCard } from '@/components/admin/ConversionFunnelCard';
import { SignupSourcesCard } from '@/components/admin/SignupSourcesCard';
import { Button } from '@/components/ui/button';
import { formatCompact, formatRelativeTerse } from '@/lib/admin-theme';
import { useAdminPeriod } from '@/hooks/useAdminPeriod';

interface DashboardSeries {
  period: string;
  kpis: {
    signups: { current: number; previous: number };
    sessions: { current: number; previous: number };
    interviews: { current: number; previous: number };
    creditsBurned: { current: number; previous: number };
    activeSubscriptions: number;
    cancelledThisPeriod: number;
    activeUsers: number;
    mrr: number;
  };
  series: {
    signupsByDay: { day: string; count: number }[];
    sessionsByDay: { day: string; [k: string]: number | string }[];
    interviewsByDay: { day: string; count: number }[];
    creditsByDay: { day: string; granted: number; used: number }[];
  };
  subscriptionMix: Record<string, Record<string, number>>;
}

interface Movers {
  topUsers: { id: string; email: string; name: string | null; creditsUsed: number }[];
  topChallenges: {
    id: string;
    title: string;
    slug?: string;
    topicSlug?: string;
    difficulty?: string;
    passedCount: number;
  }[];
  topTemplates: {
    id: string;
    name: string;
    category: string;
    usageCount: number;
    isFeatured: boolean;
  }[];
}

interface AdminAction {
  id: string;
  action: string;
  resource: string | null;
  resourceId: string | null;
  metadata: unknown;
  createdAt: string;
  user: { id: string; email: string; name: string | null } | null;
}

export function AdminDashboardPage() {
  const { period, setPeriod } = useAdminPeriod('30d');
  const [data, setData] = useState<DashboardSeries | null>(null);
  const [movers, setMovers] = useState<Movers | null>(null);
  const [actions, setActions] = useState<AdminAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const load = (silent = false) => {
    if (!silent) setRefreshing(true);
    Promise.all([
      adminService.getDashboardSeries({ period }),
      adminService.getDashboardMovers({ period }),
      adminService.getRecentAdminActions(8),
    ])
      .then(([seriesData, moversData, actionsData]) => {
        setData(seriesData);
        setMovers(moversData);
        setActions(actionsData);
        setSyncedAt(Date.now());
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), 60_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  if (loading || !data) return <PageLoader />;

  const sessionModeKeys = data.series.sessionsByDay.length
    ? Object.keys(data.series.sessionsByDay[0]).filter((k) => k !== 'day')
    : [];

  const palette = chartPalette();

  // Subscription mix → flat array for pie chart
  const subPie: { name: string; value: number; tone: string }[] = [];
  for (const [plan, byStatus] of Object.entries(data.subscriptionMix)) {
    const active = byStatus['ACTIVE'] ?? 0;
    if (active > 0) subPie.push({ name: plan, value: active, tone: plan });
  }

  const totalCredits =
    data.series.creditsByDay.reduce((s, d) => s + d.used, 0) || 0;

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Overview · Live"
        title="Mission Control"
        description="Cross-domain readout of platform health. Every figure is current to the active period; sparklines compare against the prior window."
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

      {/* KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          label="Signups"
          value={data.kpis.signups.current}
          previous={data.kpis.signups.previous}
          spark={data.series.signupsByDay.map((d) => d.count)}
          icon={<UsersIcon className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="Sessions"
          value={data.kpis.sessions.current}
          previous={data.kpis.sessions.previous}
          spark={data.series.sessionsByDay.map((d) =>
            sessionModeKeys.reduce((s, k) => s + (Number(d[k]) || 0), 0),
          )}
          caption={`${data.kpis.activeUsers} active users`}
          icon={<ActivityIcon className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="Interviews"
          value={data.kpis.interviews.current}
          previous={data.kpis.interviews.previous}
          spark={data.series.interviewsByDay.map((d) => d.count)}
          icon={<TrendingUpIcon className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="AI usage (internal)"
          value={data.kpis.creditsBurned.current}
          format={formatCompact}
          previous={data.kpis.creditsBurned.previous}
          spark={data.series.creditsByDay.map((d) => d.used)}
          invertDelta
          highlight
          icon={<ZapIcon className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="MRR"
          value={data.kpis.mrr}
          format={(n) => `$${formatCompact(n)}`}
          unit="USD"
          caption={`${data.kpis.activeSubscriptions} active subs`}
          icon={<CreditCardIcon className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="Cancellations"
          value={data.kpis.cancelledThisPeriod}
          invertDelta
          caption="this period"
        />
        <MetricCard
          label="Active Users"
          value={data.kpis.activeUsers}
          caption="distinct, period"
        />
        <MetricCard
          label="Active Subs"
          value={data.kpis.activeSubscriptions}
          icon={<Building2Icon className="h-3.5 w-3.5" />}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          eyebrow="Daily Activity · Stacked"
          title="Sessions by mode"
          trailing={`${period}`}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <AreaChart data={data.series.sessionsByDay}>
              <CartesianGrid {...adminChartTheme.grid} />
              <XAxis
                dataKey="day"
                {...adminChartTheme.axis}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis {...adminChartTheme.axis} width={32} />
              <Tooltip {...adminChartTheme.tooltip} />
              {sessionModeKeys.map((key, idx) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stackId="1"
                  stroke={palette[idx % palette.length]}
                  fill={palette[idx % palette.length]}
                  fillOpacity={0.32}
                  strokeWidth={1.5}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          eyebrow="AI usage · Granted vs Used"
          title="Token economy"
          trailing={`${formatCompact(totalCredits)} units`}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <LineChart data={data.series.creditsByDay}>
              <CartesianGrid {...adminChartTheme.grid} />
              <XAxis
                dataKey="day"
                {...adminChartTheme.axis}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis
                {...adminChartTheme.axis}
                width={40}
                tickFormatter={formatCompact}
              />
              <Tooltip
                {...adminChartTheme.tooltip}
                formatter={(value) => formatCompact(Number(value))}
              />
              <Line
                type="monotone"
                dataKey="granted"
                stroke={adminChartTheme.colors.primary}
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="used"
                stroke={adminChartTheme.colors.accent}
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Free → paid conversion funnel + acquisition sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ConversionFunnelCard period={period} />
        <SignupSourcesCard period={period} />
      </div>

      {/* Hero strip with running totals + subscription donut */}
      <div className="grid lg:grid-cols-[3fr_2fr] gap-4">
        <HeroPanel className="p-8 flex flex-col justify-between gap-4 min-h-[16rem]">
          <div className="space-y-2">
            <div
              className="flex items-center gap-2 text-xs font-medium text-muted-foreground"

            >
              <ZapIcon className="h-3 w-3 text-primary" />
              Total AI usage · Period
            </div>
            <div className="flex items-baseline gap-3">
              <MonoCount
                value={totalCredits}
                format={formatCompact}
                className="text-7xl font-bold tracking-tight tabular-nums leading-none"
              />
              <span
                className="text-sm uppercase text-muted-foreground"

              >
                tokens
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground max-w-md">
            Aggregate Anthropic-equivalent token spend across all features. Cross-reference with{' '}
            <Link to="/admin/ai-cost" className="text-primary hover:underline">
              AI Cost
            </Link>{' '}
            for margin analysis.
          </p>
        </HeroPanel>

        <ChartCard
          eyebrow="Subscriptions · Active mix"
          title="Plan distribution"
          height={240}
        >
          {subPie.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              No active subscriptions
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie
                  data={subPie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                  stroke="var(--background)"
                >
                  {subPie.map((_, idx) => (
                    <Cell key={idx} fill={palette[idx % palette.length]} />
                  ))}
                </Pie>
                <Tooltip {...adminChartTheme.tooltip} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Movers row */}
      {movers && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-3">
            <SectionHeader eyebrow="Top Users · By spend" title="Heaviest hitters" />
            <HeatBar
              rows={movers.topUsers.map((u) => ({
                key: u.id,
                label: u.email,
                value: u.creditsUsed,
                caption: 'units',
              }))}
              valueLabel="units"
              emptyMessage="No usage in this period."
              onSelect={(id) => (window.location.href = `/admin/users/${id}`)}
            />
          </div>

          <div className="space-y-3">
            <SectionHeader
              eyebrow="Top Challenges · Accepted"
              title="Learn momentum"
            />
            <HeatBar
              rows={movers.topChallenges.map((c) => ({
                key: c.id,
                label: c.title,
                value: c.passedCount,
                caption: c.difficulty?.toUpperCase() ?? 'ACCEPTED',
              }))}
              emptyMessage="No challenge submissions in this period."
            />
          </div>

          <div className="space-y-3">
            <SectionHeader eyebrow="Top Templates · All-time" title="Reference designs" />
            <HeatBar
              rows={movers.topTemplates.map((t) => ({
                key: t.id,
                label: t.name,
                value: t.usageCount,
                caption: t.category,
                hint: t.isFeatured ? '★' : undefined,
              }))}
              emptyMessage="No template usage tracked."
            />
          </div>
        </div>
      )}

      {/* Recent admin actions */}
      <div className="space-y-3">
        <SectionHeader
          eyebrow="Audit · Last 8 admin actions"
          title="Operator log"
          trailing={
            <Link
              to="/admin/audit-logs"
              className="text-primary hover:underline"
            >
              View all →
            </Link>
          }
        />
        <div className="border border-border rounded-md divide-y divide-border/60">
          {actions.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No admin actions in audit log.
            </div>
          ) : (
            actions.map((a) => (
              <div
                key={a.id}
                className="px-4 py-3 flex items-center gap-3 hover:bg-muted/30 transition-colors"
              >
                <StatusChip tone="orange">{a.action.replace('admin.', '')}</StatusChip>
                <span className="text-sm text-muted-foreground">
                  by{' '}
                  <span className="text-foreground">
                    {a.user?.email ?? 'system'}
                  </span>
                </span>
                {a.resource && (
                  <span className="text-xs text-muted-foreground">
                    {a.resource}
                    {a.resourceId && `:${a.resourceId.slice(0, 8)}`}
                  </span>
                )}
                <span
                  className="ml-auto text-xs text-muted-foreground"

                >
                  {formatRelativeTerse(a.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
