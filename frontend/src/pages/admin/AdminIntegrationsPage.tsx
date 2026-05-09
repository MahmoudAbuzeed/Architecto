import { useEffect, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, Loader2, RefreshCw, ShieldOff, XCircle } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import {
  DataTable,
  LivePulse,
  MetricCard,
  PageHeader,
  PageLoader,
  SectionHeader,
  StatusChip,
} from '@/components/admin/primitives';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatRelativeTerse } from '@/lib/admin-theme';

interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
  user: { id: string; email: string; name: string | null };
  deliveryCount: number;
  successCount: number;
  successRate: number | null;
}

interface WebhookDelivery {
  id: string;
  event: string;
  statusCode: number | null;
  attempts: number;
  deliveredAt: string | null;
  createdAt: string;
  endpoint: { id: string; url: string; user: { email: string } };
}

interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  isActive: boolean;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  user: { id: string; email: string; name: string | null };
}

export function AdminIntegrationsPage() {
  const [webhooksData, setWebhooksData] = useState<{
    endpoints: WebhookEndpoint[];
    recentDeliveries: WebhookDelivery[];
  } | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const reload = (silent = false) => {
    if (!silent) setRefreshing(true);
    return Promise.all([adminService.getWebhooks(), adminService.getApiKeys()])
      .then(([wh, ak]) => {
        setWebhooksData(wh);
        setApiKeys(ak);
        setSyncedAt(Date.now());
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminService.getWebhooks(), adminService.getApiKeys()]).then(
      ([wh, ak]) => {
        if (cancelled) return;
        setWebhooksData(wh);
        setApiKeys(ak);
        setSyncedAt(Date.now());
        setLoading(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleWebhook = async (id: string, isActive: boolean) => {
    await adminService.toggleWebhook(id, isActive);
    reload(true);
  };

  const revokeKey = async (id: string) => {
    if (!confirm('Revoke this API key? This cannot be undone.')) return;
    await adminService.revokeApiKey(id);
    reload(true);
  };

  if (loading || !webhooksData) return <PageLoader />;

  const totalDeliveries = webhooksData.endpoints.reduce((s, e) => s + e.deliveryCount, 0);
  const totalSuccesses = webhooksData.endpoints.reduce((s, e) => s + e.successCount, 0);
  const overallRate = totalDeliveries > 0 ? (totalSuccesses / totalDeliveries) * 100 : null;

  const webhookColumns: ColumnDef<WebhookEndpoint>[] = [
    {
      header: 'Status',
      id: 'status',
      cell: ({ row }) => (
        <StatusChip tone={row.original.isActive ? 'green' : 'neutral'}>
          {row.original.isActive ? 'Active' : 'Disabled'}
        </StatusChip>
      ),
    },
    {
      header: 'URL',
      accessorKey: 'url',
      cell: ({ row }) => (
        <div className="text-xs max-w-[280px] truncate">
          {row.original.url}
        </div>
      ),
    },
    {
      header: 'Owner',
      accessorKey: 'user.email',
      cell: ({ row }) => (
        <div className="text-sm truncate max-w-[200px]">{row.original.user.email}</div>
      ),
    },
    {
      header: 'Events',
      id: 'events',
      cell: ({ row }) => (
        <span
          className="text-xs tabular-nums text-muted-foreground"

        >
          {row.original.events.length}
        </span>
      ),
    },
    {
      header: 'Deliveries',
      id: 'deliveries',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm">
          {row.original.deliveryCount}
        </span>
      ),
    },
    {
      header: 'Success',
      id: 'success',
      cell: ({ row }) => {
        const rate = row.original.successRate;
        if (rate === null) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <StatusChip tone={rate >= 95 ? 'green' : rate >= 80 ? 'amber' : 'red'}>
            {rate.toFixed(1)}%
          </StatusChip>
        );
      },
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
    {
      header: '',
      id: 'actions',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            toggleWebhook(row.original.id, !row.original.isActive);
          }}
          className="h-7 text-xs"
        >
          {row.original.isActive ? 'Disable' : 'Enable'}
        </Button>
      ),
    },
  ];

  const apiKeyColumns: ColumnDef<ApiKey>[] = [
    {
      header: 'Status',
      id: 'status',
      cell: ({ row }) => (
        <StatusChip tone={row.original.isActive ? 'green' : 'neutral'}>
          {row.original.isActive ? 'Active' : 'Revoked'}
        </StatusChip>
      ),
    },
    {
      header: 'Name',
      accessorKey: 'name',
    },
    {
      header: 'Prefix',
      accessorKey: 'keyPrefix',
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.keyPrefix}…
        </span>
      ),
    },
    {
      header: 'Owner',
      accessorKey: 'user.email',
      cell: ({ row }) => (
        <div className="text-sm truncate max-w-[200px]">{row.original.user.email}</div>
      ),
    },
    {
      header: 'Scopes',
      id: 'scopes',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-[260px]">
          {row.original.scopes.slice(0, 3).map((s) => (
            <StatusChip key={s} tone="blue">
              {s}
            </StatusChip>
          ))}
          {row.original.scopes.length > 3 && (
            <span
              className="text-xs font-medium text-muted-foreground"

            >
              +{row.original.scopes.length - 3}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Last Used',
      accessorKey: 'lastUsedAt',
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatRelativeTerse(row.original.lastUsedAt)}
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
    {
      header: '',
      id: 'actions',
      cell: ({ row }) =>
        row.original.isActive && (
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              revokeKey(row.original.id);
            }}
            className="h-7 text-xs gap-1.5 text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <ShieldOff className="h-3.5 w-3.5" />
            Revoke
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        eyebrow="System · Integrations"
        title="Webhooks & API Keys"
        description="Outbound webhooks and programmatic API keys. Watch delivery health, revoke compromised keys, disable noisy endpoints."
        actions={
          <>
            <LivePulse syncedAt={syncedAt} />
            <Button
              size="sm"
              variant="outline"
              onClick={() => reload()}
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
        <MetricCard label="Endpoints" value={webhooksData.endpoints.length} />
        <MetricCard label="Total Deliveries" value={totalDeliveries} />
        <MetricCard
          label="Success Rate"
          value={overallRate ?? 0}
          format={(n) => `${n.toFixed(1)}%`}
          highlight={overallRate !== null && overallRate >= 95}
          caption={overallRate === null ? 'no data' : ''}
        />
        <MetricCard label="API Keys (active)" value={apiKeys.filter((k) => k.isActive).length} />
      </div>

      <Tabs defaultValue="webhooks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="deliveries">Recent Deliveries</TabsTrigger>
        </TabsList>

        <TabsContent value="webhooks" className="space-y-3">
          <SectionHeader
            eyebrow={`Endpoints · ${webhooksData.endpoints.length}`}
            title="Outbound webhooks"
          />
          <DataTable
            columns={webhookColumns}
            data={webhooksData.endpoints}
            density="compact"
            emptyMessage="No webhook endpoints registered yet."
            csvFilename="webhooks.csv"
          />
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-3">
          <SectionHeader eyebrow={`API Keys · ${apiKeys.length}`} title="Programmatic access" />
          <DataTable
            columns={apiKeyColumns}
            data={apiKeys}
            density="compact"
            emptyMessage="No API keys exist yet."
            csvFilename="api-keys.csv"
          />
        </TabsContent>

        <TabsContent value="deliveries" className="space-y-3">
          <SectionHeader
            eyebrow="Last 50 webhook deliveries · All endpoints"
            title="Delivery feed"
          />
          <div className="border border-border rounded-md overflow-hidden divide-y divide-border/60 max-h-[40rem] overflow-y-auto">
            {webhooksData.recentDeliveries.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                No deliveries recorded.
              </div>
            ) : (
              webhooksData.recentDeliveries.map((d) => {
                const ok = d.statusCode !== null && d.statusCode >= 200 && d.statusCode < 300;
                return (
                  <div key={d.id} className="px-4 py-3 flex items-center gap-3">
                    {ok ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-red-500" />
                    )}
                    <StatusChip tone={ok ? 'green' : 'red'}>{d.statusCode ?? 'failed'}</StatusChip>
                    <span className="text-xs flex-1">
                      {d.event}
                    </span>
                    <span
                      className="text-xs text-muted-foreground truncate max-w-[260px]"

                    >
                      {d.endpoint.url}
                    </span>
                    <span
                      className="text-xs tabular-nums text-muted-foreground"

                    >
                      ×{d.attempts}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTerse(d.createdAt)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
