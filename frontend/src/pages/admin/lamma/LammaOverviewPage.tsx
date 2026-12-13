import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  adminChartTheme,
  ChartCard,
  MetricCard,
  PageHeader,
  StatusChip,
} from '@/components/admin/primitives';
import { useAsyncData } from '@/hooks/useAsyncData';
import { lammaService } from '@/services/lamma/lamma.service';
import { QUIZ_STATUSES } from '@/types/lamma';
import { Spinner } from '@/components/admin/lamma/ui';
import { quizStatusLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

const DAYS = 28;

export default function LammaOverviewPage() {
  const me = useAsyncData((s) => lammaService.me(s), [], { cacheKey: lammaKey('me') });
  const stats = useAsyncData((s) => lammaService.stats(s), [], { cacheKey: lammaKey('stats') });
  const summary = useAsyncData((s) => lammaService.summary(DAYS, s), [], { cacheKey: lammaKey('summary', DAYS) });
  const ai = useAsyncData((s) => lammaService.aiUsage(s), [], { cacheKey: lammaKey('ai-usage') });

  const activePlayers = useMemo(
    () => [...(summary.data?.dailyActivePlayers ?? [])].reverse(),
    [summary.data],
  );
  const eventsPerDay = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const e of summary.data?.events ?? []) byDay.set(e.day, (byDay.get(e.day) ?? 0) + e.n);
    return [...byDay.entries()]
      .map(([day, events]) => ({ day, events }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [summary.data]);
  const topEvents = useMemo(() => {
    const byName = new Map<string, number>();
    for (const e of summary.data?.events ?? []) byName.set(e.name, (byName.get(e.name) ?? 0) + e.n);
    return [...byName.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [summary.data]);

  const refresh = () => {
    void stats.refetch();
    void summary.refetch();
    void ai.refetch();
  };

  const s = stats.data;
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lamma"
        title="Overview"
        description="Players, quizzes and moderation for Lamma (لمّة), the Arabic trivia app."
        actions={
          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />

      {me.data && (
        <p className="text-xs text-muted-foreground">
          Acting on Lamma as <bdi className="text-foreground">{me.data.name}</bdi>
          {me.data.source === 'architecto' ? ' (Architecto admin)' : ' (Lamma admin account)'}.
          Actions are recorded in Lamma’s audit log under this name.
        </p>
      )}

      {!s && stats.isLoading && <Spinner />}
      {stats.error && !s && (
        <Card className="p-6 text-sm text-muted-foreground">
          Lamma did not answer. Check that its backend is running and allows this site (CORS).
        </Card>
      )}

      {s && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Players" value={s.users.total} caption={`${s.users.guests} guests`} />
            <MetricCard label="Active, 7 days" value={s.users.active7d} />
            <MetricCard label="New, 24 h" value={s.users.new24h} />
            <MetricCard label="Plays, 24 h" value={s.activity.plays24h} />
            <MetricCard label="Rooms, 24 h" value={s.activity.rooms24h} />
            <MetricCard label="Matches, 24 h" value={s.activity.matches24h} />
            <MetricCard label="Quizzes" value={s.quizzes.total} caption="not removed" />
            <Card className="p-4 space-y-2">
              <div className="text-xs text-muted-foreground">Waiting on admins</div>
              <Link to="/admin/lamma/review" className="flex items-baseline justify-between hover:underline">
                <span className="text-sm">Packs to review</span>
                <span className="text-xl font-semibold tabular-nums">{s.moderation.reviewQueue}</span>
              </Link>
              <Link to="/admin/lamma/reports" className="flex items-baseline justify-between hover:underline">
                <span className="text-sm">Open reports</span>
                <span className="text-xl font-semibold tabular-nums">{s.moderation.openReports}</span>
              </Link>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard eyebrow={`Last ${DAYS} days`} title="Players who finished a play">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={activePlayers}>
                  <CartesianGrid {...adminChartTheme.grid} />
                  <XAxis dataKey="day" {...adminChartTheme.axis} tickFormatter={(v: string) => v.slice(5)} />
                  <YAxis {...adminChartTheme.axis} width={32} allowDecimals={false} />
                  <Tooltip {...adminChartTheme.tooltip} />
                  <Area
                    type="monotone"
                    dataKey="users"
                    name="Players"
                    stroke={adminChartTheme.colors.accent}
                    fill={adminChartTheme.colors.accent}
                    fillOpacity={0.25}
                    strokeWidth={1.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard eyebrow={`Last ${DAYS} days`} title="App events">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={eventsPerDay}>
                  <CartesianGrid {...adminChartTheme.grid} />
                  <XAxis dataKey="day" {...adminChartTheme.axis} tickFormatter={(v: string) => v.slice(5)} />
                  <YAxis {...adminChartTheme.axis} width={40} allowDecimals={false} />
                  <Tooltip {...adminChartTheme.tooltip} />
                  <Bar dataKey="events" name="Events" fill={adminChartTheme.colors.primary} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-5 space-y-3">
              <h3 className="text-base font-semibold">Quizzes by status</h3>
              <ul className="space-y-1.5 text-sm">
                {QUIZ_STATUSES.filter((st) => s.quizzes.byStatus[st]).map((st) => (
                  <li key={st} className="flex justify-between">
                    <Link
                      to={`/admin/lamma/quizzes?status=${st}`}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {quizStatusLabel(st)}
                    </Link>
                    <span className="tabular-nums">{s.quizzes.byStatus[st]}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5 space-y-3">
              <h3 className="text-base font-semibold">Most frequent app events</h3>
              <ul className="space-y-1.5 text-sm">
                {topEvents.length === 0 && <li className="text-muted-foreground">None recorded.</li>}
                {topEvents.map(([name, n]) => (
                  <li key={name} className="flex justify-between gap-3">
                    <span className="font-mono text-xs truncate">{name}</span>
                    <span className="tabular-nums">{n.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5 space-y-3">
              <h3 className="text-base font-semibold">Services</h3>
              <div className="flex flex-wrap gap-2">
                <StatusChip tone={s.ai.available ? 'green' : 'neutral'} className="normal-case">
                  AI {s.ai.available ? 'on' : 'off'}
                </StatusChip>
                <StatusChip tone={s.redis ? 'green' : 'red'} className="normal-case">
                  Redis {s.redis ? 'up' : 'down'}
                </StatusChip>
              </div>
              {ai.data && (
                <div className="text-sm space-y-1">
                  <div className="text-muted-foreground">
                    {ai.data.calls} recent AI calls · {ai.data.totals.input.toLocaleString()} tokens in ·{' '}
                    {ai.data.totals.output.toLocaleString()} out
                  </div>
                  {Object.entries(ai.data.byModel).map(([model, n]) => (
                    <div key={model} className="flex justify-between">
                      <span className="font-mono text-xs">{model}</span>
                      <span className="tabular-nums">{n}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
