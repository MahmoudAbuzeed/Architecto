import { useEffect, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ClockIcon,
  EyeIcon,
  Loader2,
  MousePointerClickIcon,
  RefreshCw,
  UsersIcon,
} from 'lucide-react';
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
  type ChipTone,
} from '@/components/admin/primitives';
import { PeriodSelector } from '@/components/admin/primitives/FilterBar';
import { Button } from '@/components/ui/button';
import { formatCompact, formatRelativeTerse } from '@/lib/admin-theme';
import { useAdminPeriod } from '@/hooks/useAdminPeriod';

interface ActivityOverview {
  period: string;
  kpis: {
    dau: number;
    wau: number;
    mau: number;
    stickiness: number;
    pageViews: { current: number; previous: number };
    uniqueUsers: { current: number; previous: number };
    interactions: { current: number; previous: number };
    sessions: { current: number; previous: number };
    avgSessionDurationMs: number;
    avgPagesPerSession: number;
  };
  series: {
    pageViewsByDay: { day: string; views: number; users: number }[];
  };
  topPages: { path: string; views: number; uniqueUsers: number }[];
  topPagesByTime: {
    path: string;
    totalMs: number;
    avgMs: number;
    views: number;
  }[];
  topInteractions: { name: string; count: number; uniqueUsers: number }[];
}

interface FeedItem {
  id: string;
  eventType: string;
  path: string;
  name: string | null;
  durationMs: number | null;
  createdAt: string;
  user: { id: string; email: string; name: string | null } | null;
}

const EVENT_TONE: Record<string, ChipTone> = {
  page_view: 'blue',
  page_leave: 'neutral',
  interaction: 'purple',
};

function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) return `${minutes}m ${seconds}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

export function AdminUserActivityPage() {
  const { period, setPeriod } = useAdminPeriod('30d');
  const [data, setData] = useState<ActivityOverview | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const load = (silent = false) => {
    if (!silent) setRefreshing(true);
    Promise.all([
      adminService.getUserActivity({ period }),
      adminService.getUserActivityFeed({ limit: 20 }),
    ])
      .then(([overview, feedData]) => {
        setData(overview);
        setFeed(feedData.items);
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

  const { kpis } = data;

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Overview · First-party"
        title="User Analytics"
        description="Where users go, where they spend time, and what they do — page views, visible time-on-page, and key interactions for logged-in users."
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
              <span className="text-xs uppercase">Sync</span>
            </Button>
          </>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          label="DAU"
          value={kpis.dau}
          caption="active last 24h"
          icon={<UsersIcon className="h-3.5 w-3.5" />}
          highlight
        />
        <MetricCard label="WAU" value={kpis.wau} caption="active last 7 days" />
        <MetricCard label="MAU" value={kpis.mau} caption="active last 30 days" />
        <MetricCard
          label="Stickiness"
          value={kpis.stickiness}
          format={(n) => `${Math.round(n * 100)}%`}
          caption="DAU / MAU"
        />
        <MetricCard
          label="Page Views"
          value={kpis.pageViews.current}
          previous={kpis.pageViews.previous}
          format={formatCompact}
          spark={data.series.pageViewsByDay.map((d) => d.views)}
          icon={<EyeIcon className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="Unique Users"
          value={kpis.uniqueUsers.current}
          previous={kpis.uniqueUsers.previous}
          caption="in period"
        />
        <MetricCard
          label="Sessions"
          value={kpis.sessions.current}
          previous={kpis.sessions.previous}
          caption={`${kpis.avgPagesPerSession} pages / session`}
        />
        <MetricCard
          label="Avg Session"
          value={kpis.avgSessionDurationMs}
          format={formatDuration}
          caption="first to last event"
          icon={<ClockIcon className="h-3.5 w-3.5" />}
        />
      </div>

      {/* Traffic timeseries */}
      <ChartCard
        eyebrow="Daily Traffic · Views + Users"
        title="Page views over time"
        trailing={`${period}`}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <ComposedChart data={data.series.pageViewsByDay}>
            <CartesianGrid {...adminChartTheme.grid} />
            <XAxis
              dataKey="day"
              {...adminChartTheme.axis}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis {...adminChartTheme.axis} width={36} tickFormatter={formatCompact} />
            <Tooltip {...adminChartTheme.tooltip} />
            <Area
              type="monotone"
              dataKey="views"
              stroke={adminChartTheme.colors.primary}
              fill={adminChartTheme.colors.primary}
              fillOpacity={0.32}
              strokeWidth={1.5}
            />
            <Line
              type="monotone"
              dataKey="users"
              stroke={adminChartTheme.colors.accent}
              strokeWidth={1.5}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Top pages by views and by time spent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <SectionHeader eyebrow="Pages · By views" title="Most viewed pages" />
          <HeatBar
            rows={data.topPages.map((p) => ({
              key: p.path,
              label: p.path,
              value: p.views,
              caption: `${p.uniqueUsers} users`,
            }))}
            valueLabel="views"
            emptyMessage="No page views in this period yet."
          />
        </div>
        <div className="space-y-3">
          <SectionHeader
            eyebrow="Pages · By visible time"
            title="Where users spend time"
          />
          <HeatBar
            rows={data.topPagesByTime.map((p) => ({
              key: p.path,
              label: p.path,
              value: Math.round(p.totalMs / 60_000),
              caption: `avg ${formatDuration(p.avgMs)} / view`,
            }))}
            valueLabel="min"
            emptyMessage="No time-on-page data in this period yet."
          />
        </div>
      </div>

      {/* Top interactions */}
      <div className="space-y-3">
        <SectionHeader
          eyebrow="Interactions · Key actions"
          title="What users do"
          trailing={`${formatCompact(kpis.interactions.current)} total`}
        />
        <HeatBar
          rows={data.topInteractions.map((i) => ({
            key: i.name,
            label: i.name.replace(/_/g, ' '),
            value: i.count,
            caption: `${i.uniqueUsers} users`,
          }))}
          valueLabel="events"
          emptyMessage="No interactions tracked in this period yet."
        />
      </div>

      {/* Recent activity feed */}
      <div className="space-y-3">
        <SectionHeader
          eyebrow="Live · Last 20 events"
          title="Recent activity"
          trailing={
            <span className="inline-flex items-center gap-1">
              <MousePointerClickIcon className="h-3 w-3" />
              newest first
            </span>
          }
        />
        <div className="border border-border rounded-md divide-y divide-border/60">
          {feed.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No activity recorded yet. Events appear as logged-in users browse
              the app.
            </div>
          ) : (
            feed.map((e) => (
              <div
                key={e.id}
                className="px-4 py-3 flex items-center gap-3 hover:bg-muted/30 transition-colors"
              >
                <StatusChip tone={EVENT_TONE[e.eventType] ?? 'neutral'}>
                  {e.eventType.replace('_', ' ')}
                </StatusChip>
                <span className="font-mono text-xs text-foreground truncate max-w-[16rem]">
                  {e.eventType === 'interaction' && e.name ? e.name : e.path}
                </span>
                <span className="text-sm text-muted-foreground truncate">
                  {e.user?.email ?? 'unknown'}
                </span>
                {e.durationMs !== null && (
                  <span className="text-xs text-muted-foreground">
                    {formatDuration(e.durationMs)}
                  </span>
                )}
                <span className="ml-auto text-xs text-muted-foreground shrink-0">
                  {formatRelativeTerse(e.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
