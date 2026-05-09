import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Loader2, RefreshCw, ShieldAlert } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  HeroPanel,
  LivePulse,
  MetricCard,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
} from '@/components/admin/primitives';
import { Button } from '@/components/ui/button';
import { formatCompact, formatRelativeTerse } from '@/lib/admin-theme';

interface Health {
  tables: {
    users: number;
    sessions: number;
    creditTransactions: number;
    auditLogs: number;
    messages: number;
    learnCacheNodes: number;
  };
  users: { admins: number; banned: number };
  featureFlags: { active: number; total: number };
  recentErrorActions: {
    id: string;
    action: string;
    resource: string | null;
    createdAt: string;
    metadata: unknown;
  }[];
  failedDeliveries24h: number;
  migrations: { name: string; finished_at: string | null; rolled_back_at: string | null }[];
  timestamp: string;
}

export function AdminHealthPage() {
  const [data, setData] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchHealth = () => {
      adminService
        .getSystemHealth()
        .then((d) => {
          if (cancelled) return;
          setData(d);
          setSyncedAt(Date.now());
          setLoading(false);
        });
    };
    fetchHealth();
    const id = setInterval(fetchHealth, 30_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const refresh = () => {
    setRefreshing(true);
    adminService
      .getSystemHealth()
      .then((d) => {
        setData(d);
        setSyncedAt(Date.now());
      })
      .finally(() => setRefreshing(false));
  };

  if (loading || !data) return <PageLoader />;

  const flagsRatio =
    data.featureFlags.total > 0
      ? (data.featureFlags.active / data.featureFlags.total) * 100
      : 0;

  const hasMigrationIssues = data.migrations.some((m) => m.rolled_back_at !== null);

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="System · Health"
        title="System Health"
        description="Database row counts, error signals, migration status, and audit telemetry. Auto-refreshes every 30 seconds."
        actions={
          <>
            <LivePulse syncedAt={syncedAt} />
            <Button
              size="sm"
              variant="outline"
              onClick={refresh}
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

      {hasMigrationIssues && (
        <div className="relative border border-destructive/40 bg-destructive/5 rounded-md p-4 flex items-start gap-3">
          <ShieldAlert className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div
              className="text-xs font-medium text-destructive"

            >
              Migration alert
            </div>
            <div className="text-sm">
              One or more recent migrations were rolled back. Inspect the migration history below.
            </div>
          </div>
        </div>
      )}

      <SectionHeader eyebrow="Tables · Row counts" title="Database surface" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <MetricCard
          label="Users"
          value={data.tables.users}
          format={formatCompact}
        />
        <MetricCard
          label="Sessions"
          value={data.tables.sessions}
          format={formatCompact}
        />
        <MetricCard
          label="Credit Tx"
          value={data.tables.creditTransactions}
          format={formatCompact}
        />
        <MetricCard
          label="Audit Logs"
          value={data.tables.auditLogs}
          format={formatCompact}
        />
        <MetricCard
          label="Messages"
          value={data.tables.messages}
          format={formatCompact}
        />
        <MetricCard
          label="Cache Nodes"
          value={data.tables.learnCacheNodes}
          format={formatCompact}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <HeroPanel className="p-7 space-y-3">
          <div
            className="text-xs font-medium text-muted-foreground"

          >
            Users · Operators & flagged
          </div>
          <div className="grid grid-cols-2 gap-6 pt-2">
            <div>
              <div
                className="text-xs font-medium text-muted-foreground"

              >
                Admins
              </div>
              <div className="text-3xl font-semibold tabular-nums mt-1">
                {data.users.admins}
              </div>
            </div>
            <div>
              <div
                className="text-xs font-medium text-muted-foreground"

              >
                Banned
              </div>
              <div
                className={`text-3xl font-semibold tabular-nums mt-1 ${
                  data.users.banned > 0 ? 'text-destructive' : ''
                }`}

              >
                {data.users.banned}
              </div>
            </div>
          </div>
        </HeroPanel>

        <HeroPanel className="p-7 space-y-3" tone={data.failedDeliveries24h > 0 ? 'orange' : 'border'}>
          <div
            className="text-xs font-medium text-muted-foreground"

          >
            Webhooks · 24h health
          </div>
          <div className="flex items-baseline gap-3 pt-2">
            <div
              className={`text-5xl font-bold tabular-nums ${
                data.failedDeliveries24h > 0 ? 'text-destructive' : ''
              }`}

            >
              {data.failedDeliveries24h}
            </div>
            <span
              className="text-xs uppercase text-muted-foreground"

            >
              failed
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            Failed (statusCode ≥ 400 or null) in the last 24 hours.{' '}
            <Link
              to="/admin/integrations"
              className="text-primary hover:underline"
            >
              View deliveries →
            </Link>
          </div>
        </HeroPanel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <SectionHeader
            eyebrow="Feature Flags"
            title="Active toggle ratio"
            trailing={`${data.featureFlags.active} / ${data.featureFlags.total}`}
          />
          <div className="border border-border rounded-md p-5 space-y-3">
            <div className="relative h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all"
                style={{ width: `${flagsRatio}%` }}
              />
            </div>
            <div
              className="flex items-center justify-between text-xs font-medium text-muted-foreground"

            >
              <span>{flagsRatio.toFixed(0)}% enabled</span>
              <Link
                to="/admin/feature-flags"
                className="text-primary hover:underline normal-case tracking-normal"
              >
                manage →
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <SectionHeader
            eyebrow="Migrations · Last 10"
            title="Schema history"
          />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60 max-h-72 overflow-y-auto">
            {data.migrations.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                Migration table not accessible.
              </div>
            ) : (
              data.migrations.map((m) => {
                const ok = m.finished_at && !m.rolled_back_at;
                const tone = m.rolled_back_at ? 'red' : ok ? 'green' : 'amber';
                return (
                  <div
                    key={m.name}
                    className="px-4 py-2.5 flex items-center gap-3 text-xs"

                  >
                    <StatusChip tone={tone}>
                      {m.rolled_back_at ? 'rolled back' : ok ? 'OK' : 'pending'}
                    </StatusChip>
                    <span className="flex-1 truncate text-foreground">{m.name}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {data.recentErrorActions.length > 0 && (
        <div className="space-y-3">
          <SectionHeader
            eyebrow="Errors · Recent in audit log"
            title="Latest exceptions"
          />
          <div className="border border-destructive/30 rounded-md overflow-hidden divide-y divide-border/60">
            {data.recentErrorActions.map((e) => (
              <div key={e.id} className="px-4 py-3 flex items-center gap-3">
                <AlertCircle className="h-3.5 w-3.5 text-destructive shrink-0" />
                <span className="text-sm flex-1">
                  {e.action}
                </span>
                {e.resource && (
                  <span className="text-xs text-muted-foreground">
                    {e.resource}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTerse(e.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
