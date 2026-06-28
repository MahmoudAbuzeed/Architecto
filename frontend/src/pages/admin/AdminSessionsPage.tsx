import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Loader2, RefreshCw } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  ChartCard,
  DataTable,
  HeatBar,
  LivePulse,
  MetricCard,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
  adminChartTheme,
  chartPalette,
  difficultyToTone,
  statusToTone,
} from '@/components/admin/primitives';
import { FilterBar, FilterPills, PeriodSelector } from '@/components/admin/primitives/FilterBar';
import { Button } from '@/components/ui/button';
import { formatRelativeTerse } from '@/lib/admin-theme';
import { useAdminPeriod } from '@/hooks/useAdminPeriod';

interface AnalyticsResp {
  total: number;
  completedSessions: number;
  completionRate: number;
  byMode: Record<string, number>;
  byStatus: Record<string, number>;
  sessionsByDay: { day: string; [k: string]: number | string }[];
}

interface SessionRow {
  id: string;
  title: string;
  mode: string;
  status: string;
  createdAt: string;
  topicSlug: string | null;
  user: { id: string; email: string; name: string | null };
  design: { scores: { overallScore: number }[] } | null;
  _count: { messages: number };
}

const MODE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'DESIGN', label: 'Design' },
  { value: 'LEARN', label: 'Learn' },
  { value: 'ANALYZE', label: 'Analyze' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'WALKTHROUGH', label: 'Walk' },
] as const;

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'INTERVIEWING', label: 'Active' },
  { value: 'GENERATING', label: 'Generating' },
  { value: 'COMPLETED', label: 'Done' },
] as const;

export function AdminSessionsPage() {
  const navigate = useNavigate();
  const { period, setPeriod } = useAdminPeriod('30d');
  const [analytics, setAnalytics] = useState<AnalyticsResp | null>(null);
  const [rows, setRows] = useState<SessionRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const loadAnalytics = (silent = false) => {
    if (!silent) setRefreshing(true);
    adminService
      .getSessionsAnalytics({ period })
      .then((d) => {
        setAnalytics(d);
        setSyncedAt(Date.now());
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  const loadList = () => {
    adminService
      .listSessions({ page, limit: 20, mode: mode || undefined, status: status || undefined, search: search || undefined })
      .then((d) => {
        setRows(d.items);
        setTotalPages(d.totalPages || 1);
      });
  };

  useEffect(() => {
    loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, mode, status]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      loadList();
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const palette = chartPalette();
  const modeKeys = useMemo(() => {
    if (!analytics?.sessionsByDay.length) return [];
    return Object.keys(analytics.sessionsByDay[0]).filter((k) => k !== 'day');
  }, [analytics]);

  const columns: ColumnDef<SessionRow>[] = [
    {
      header: 'User',
      accessorKey: 'user.email',
      cell: ({ row }) => (
        <div className="space-y-0.5 max-w-[200px]">
          <div className="text-sm truncate">{row.original.user.email}</div>
          {row.original.user.name && (
            <div className="text-xs text-muted-foreground truncate">{row.original.user.name}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Title',
      accessorKey: 'title',
      cell: ({ row }) => (
        <div className="text-sm max-w-[280px] truncate">{row.original.title}</div>
      ),
    },
    {
      header: 'Mode',
      accessorKey: 'mode',
      cell: ({ row }) => (
        <StatusChip tone={difficultyToTone(row.original.mode)}>{row.original.mode}</StatusChip>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <StatusChip tone={statusToTone(row.original.status)}>{row.original.status}</StatusChip>
      ),
    },
    {
      header: 'Score',
      id: 'score',
      cell: ({ row }) => {
        const s = row.original.design?.scores?.[0]?.overallScore;
        return (
          <span className="tabular-nums text-sm">
            {s !== undefined ? s.toFixed(1) : '—'}
          </span>
        );
      },
    },
    {
      header: 'Msgs',
      id: 'msgs',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm text-muted-foreground">
          {row.original._count.messages}
        </span>
      ),
    },
    {
      header: 'Created',
      accessorKey: 'createdAt',
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatRelativeTerse(row.original.createdAt)}
        </span>
      ),
    },
  ];

  if (loading || !analytics) return <PageLoader />;

  const modeRows = Object.entries(analytics.byMode)
    .map(([key, value]) => ({ key, label: key, value, caption: 'sessions' }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Engagement · Sessions"
        title="Session Analytics"
        description="Every chat session — design, learn, analyze, interview, walkthrough — pinned in one place. Hover the area chart to see daily mode mix."
        actions={
          <>
            <LivePulse syncedAt={syncedAt} />
            <PeriodSelector value={period} onChange={setPeriod} />
            <Button
              size="sm"
              variant="outline"
              onClick={() => loadAnalytics()}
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
        <MetricCard label="Total Sessions" value={analytics.total} />
        <MetricCard label="Completed" value={analytics.completedSessions} />
        <MetricCard
          label="Completion Rate"
          value={analytics.completionRate}
          format={(n) => `${n.toFixed(1)}%`}
          highlight
        />
        <MetricCard label="Modes Used" value={Object.keys(analytics.byMode).length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4">
        <ChartCard
          eyebrow="Daily Volume · Stacked by mode"
          title="Sessions over time"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <AreaChart data={analytics.sessionsByDay}>
              <CartesianGrid {...adminChartTheme.grid} />
              <XAxis
                dataKey="day"
                {...adminChartTheme.axis}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis {...adminChartTheme.axis} width={32} />
              <Tooltip {...adminChartTheme.tooltip} />
              {modeKeys.map((key, idx) => (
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

        <div className="space-y-3">
          <SectionHeader eyebrow="Mode Mix · Period" title="Where attention goes" />
          <HeatBar rows={modeRows} valueLabel="sessions" emptyMessage="No sessions in period." />
        </div>
      </div>

      <div className="space-y-4">
        <SectionHeader
          eyebrow="Session Ledger · Live"
          title="Browse all sessions"
          trailing={`${rows.length} of ${totalPages * 20} rows`}
        />
        <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder="Search by title or user email…">
          <FilterPills label="Mode" value={mode} options={[...MODE_OPTIONS]} onChange={setMode} />
          <FilterPills label="Status" value={status} options={[...STATUS_OPTIONS]} onChange={setStatus} />
        </FilterBar>
        <DataTable
          columns={columns}
          data={rows}
          enableCsvExport
          csvFilename="sessions.csv"
          onRowClick={(row) => navigate(`/admin/users/${row.user.id}`)}
          manualPagination={{ page, totalPages, onPageChange: setPage }}
          density="compact"
          emptyMessage="No sessions match these filters."
        />
      </div>
    </div>
  );
}
