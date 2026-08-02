import { useEffect, useState } from 'react';
import {
  Eye,
  Loader2,
  RefreshCw,
  RotateCw,
  Trash2,
  Zap,
} from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';
import { adminService } from '@/services/admin.service';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
  levelToTone,
} from '@/components/admin/primitives';
import { formatRelativeTerse } from '@/lib/admin-theme';

interface ContextRow {
  id: string;
  topicSlug: string;
  level: string;
  language: string;
  difficulty: string | null;
  isDeepDive: boolean;
  isGeneratedTopic: boolean;
  totalNodes: number;
  totalHits: number;
  createdAt: string;
}

interface CacheStats {
  contexts: number;
  nodes: number;
  totalHits: number;
  topContexts: ContextRow[];
}

interface TopicStats {
  topicSlug: string;
  contexts: number;
  totalNodes: number;
  totalHits: number;
  breakdown: Array<ContextRow & { _count: { nodes: number } }>;
}

export function AdminLearnCachePage() {
  const [data, setData] = useState<CacheStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);

  const [drillSlug, setDrillSlug] = useState<string | null>(null);
  const [drillData, setDrillData] = useState<TopicStats | null>(null);
  const [drillLoading, setDrillLoading] = useState(false);

  const [invalidateRow, setInvalidateRow] = useState<ContextRow | null>(null);
  const [invalidateReason, setInvalidateReason] = useState('');
  const [invalidating, setInvalidating] = useState(false);

  const load = (silent = false) => {
    if (!silent) setRefreshing(true);
    adminService
      .getLearnCacheStats()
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
    const id = setInterval(() => load(true), 30_000);
    return () => clearInterval(id);
     
  }, []);

  useEffect(() => {
    if (!drillSlug) {
      setDrillData(null);
      return;
    }
    setDrillLoading(true);
    adminService
      .getLearnCacheTopicStats(drillSlug)
      .then(setDrillData)
      .finally(() => setDrillLoading(false));
  }, [drillSlug]);

  if (loading || !data) return <PageLoader />;

  const totalCalls = data.totalHits + data.nodes;
  const hitRatioPct = totalCalls > 0 ? (data.totalHits / totalCalls) * 100 : 0;

  const handleInvalidate = async () => {
    if (!invalidateRow) return;
    setInvalidating(true);
    try {
      await adminService.invalidateLearnCache({
        scope: 'TOPIC',
        value: invalidateRow.topicSlug,
        reason: invalidateReason || undefined,
        invalidatedBy: 'admin',
      });
      setInvalidateRow(null);
      setInvalidateReason('');
      load();
    } finally {
      setInvalidating(false);
    }
  };

  // Aggregate top topics for HeatBar
  const aggregated = new Map<
    string,
    { slug: string; hits: number; nodes: number; entries: number }
  >();
  for (const r of data.topContexts) {
    const existing = aggregated.get(r.topicSlug);
    if (existing) {
      existing.hits += r.totalHits;
      existing.nodes += r.totalNodes;
      existing.entries += 1;
    } else {
      aggregated.set(r.topicSlug, {
        slug: r.topicSlug,
        hits: r.totalHits,
        nodes: r.totalNodes,
        entries: 1,
      });
    }
  }
  const heatRows = Array.from(aggregated.values())
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 10)
    .map((row) => ({
      key: row.slug,
      label: row.slug,
      value: row.hits,
      caption: `${row.nodes} nodes`,
      hint: row.entries > 1 ? `× ${row.entries}` : undefined,
    }));

  const columns: ColumnDef<ContextRow>[] = [
    {
      header: 'Topic',
      accessorKey: 'topicSlug',
      cell: ({ row }) => (
        <button
          onClick={() => setDrillSlug(row.original.topicSlug)}
          className="text-sm font-medium text-left truncate max-w-[260px] hover:text-primary transition-colors"
          title={row.original.topicSlug}
        >
          {row.original.topicSlug}
        </button>
      ),
    },
    {
      header: 'Level',
      accessorKey: 'level',
      cell: ({ row }) => (
        <StatusChip tone={levelToTone(row.original.level)}>
          {row.original.level.slice(0, 4)}
        </StatusChip>
      ),
    },
    {
      header: 'Lang',
      accessorKey: 'language',
      cell: ({ row }) => (
        <span className="text-xs uppercase text-muted-foreground">
          {row.original.language}
        </span>
      ),
    },
    {
      header: 'Type',
      id: 'type',
      cell: ({ row }) =>
        row.original.isDeepDive ? (
          <StatusChip tone="orange">Deep</StatusChip>
        ) : row.original.isGeneratedTopic ? (
          <StatusChip tone="pink">Gen</StatusChip>
        ) : (
          <StatusChip tone="neutral">Teach</StatusChip>
        ),
    },
    {
      header: 'Nodes',
      accessorKey: 'totalNodes',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm text-muted-foreground">
          {row.original.totalNodes.toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Hits',
      accessorKey: 'totalHits',
      cell: ({ row }) => (
        <span className="tabular-nums text-sm font-semibold">
          {row.original.totalHits.toLocaleString()}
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
      cell: ({ row }) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setDrillSlug(row.original.topicSlug)}
            title="View"
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
            onClick={() => setInvalidateRow(row.original)}
            title="Invalidate"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        eyebrow="AI & Usage · Learn Cache"
        title="Cache Engine"
        description="Live readout of the conversation-tree cache. Each hit is one Claude call avoided — internal usage is metered identically to a live call."
        actions={
          <>
            <LivePulse syncedAt={syncedAt} />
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
              <span className="text-xs">Sync</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Contexts" value={data.contexts} />
        <MetricCard label="Cached Nodes" value={data.nodes} />
        <MetricCard
          label="Calls Avoided"
          value={data.totalHits}
          highlight
          icon={<Zap className="h-3.5 w-3.5" />}
        />
        <MetricCard
          label="Hit Ratio"
          value={hitRatioPct}
          format={(n) => `${n.toFixed(1)}%`}
          caption="steady state"
        />
      </div>

      <ChartCard
        eyebrow="Top 10 by hits"
        title="Hot paths"
        height={Math.max(180, heatRows.length * 44 + 40)}
        trailing="click row → drill in"
      >
        <HeatBar
          rows={heatRows}
          onSelect={(slug) => setDrillSlug(slug)}
          valueLabel="hits"
          emptyMessage="No cache hits recorded yet. Run a learn session to seed the tree."
        />
      </ChartCard>

      <div className="space-y-3">
        <SectionHeader
          eyebrow={`${data.topContexts.length} cached contexts`}
          title="Context ledger"
          trailing="sorted by hits"
        />
        <DataTable
          columns={columns}
          data={data.topContexts}
          enableCsvExport
          csvFilename="learn-cache-contexts.csv"
          density="compact"
          emptyMessage="No contexts cached yet."
        />
      </div>

      {/* Drill-down sheet */}
      <Sheet open={!!drillSlug} onOpenChange={(open) => !open && setDrillSlug(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{drillSlug}</SheetTitle>
          </SheetHeader>

          {drillLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : drillData ? (
            <div className="py-6 space-y-6">
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-border rounded-md px-4 py-3 bg-card">
                  <div className="text-xs text-muted-foreground">Contexts</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">
                    {drillData.contexts}
                  </div>
                </div>
                <div className="border border-border rounded-md px-4 py-3 bg-card">
                  <div className="text-xs text-muted-foreground">Nodes</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">
                    {drillData.totalNodes}
                  </div>
                </div>
                <div className="border border-border rounded-md px-4 py-3 bg-card ring-1 ring-primary/30">
                  <div className="text-xs text-muted-foreground">Hits</div>
                  <div className="text-2xl font-bold tabular-nums mt-1 text-primary">
                    {drillData.totalHits}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">Variants</div>
                <div className="space-y-1.5">
                  {drillData.breakdown.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-border bg-muted/40"
                    >
                      <StatusChip tone={levelToTone(b.level)}>
                        {b.level.slice(0, 4)}
                      </StatusChip>
                      <span className="text-xs uppercase text-muted-foreground">
                        {b.language}
                      </span>
                      {b.difficulty && (
                        <Badge variant="outline" className="text-xs">
                          {b.difficulty}
                        </Badge>
                      )}
                      {b.isDeepDive && <StatusChip tone="orange">Deep</StatusChip>}
                      {b.isGeneratedTopic && <StatusChip tone="pink">Gen</StatusChip>}
                      <div className="ml-auto flex items-baseline gap-3">
                        <span className="text-xs text-muted-foreground">
                          {b._count?.nodes ?? b.totalNodes} nodes
                        </span>
                        <span className="text-sm font-semibold tabular-nums text-primary">
                          {b.totalHits.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-3">
                <div className="text-xs font-medium text-muted-foreground">Danger zone</div>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 border-destructive/40 text-destructive hover:bg-destructive/5 hover:text-destructive"
                  onClick={() => {
                    setInvalidateRow({
                      id: drillData.breakdown[0]?.id ?? '',
                      topicSlug: drillData.topicSlug,
                      level: drillData.breakdown[0]?.level ?? '',
                      language: drillData.breakdown[0]?.language ?? '',
                      difficulty: drillData.breakdown[0]?.difficulty ?? null,
                      isDeepDive: drillData.breakdown[0]?.isDeepDive ?? false,
                      isGeneratedTopic: drillData.breakdown[0]?.isGeneratedTopic ?? false,
                      totalNodes: drillData.totalNodes,
                      totalHits: drillData.totalHits,
                      createdAt: drillData.breakdown[0]?.createdAt ?? new Date().toISOString(),
                    });
                  }}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Invalidate all variants of this topic
                </Button>
                <p className="text-xs text-muted-foreground">
                  Removes every cached context for{' '}
                  <span className="font-medium">{drillData.topicSlug}</span> from the DB.
                  Future learners will hit Claude until the cache repopulates.
                </p>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No data for this topic yet.
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Invalidate confirm dialog */}
      <Dialog
        open={!!invalidateRow}
        onOpenChange={(open) => {
          if (!open) {
            setInvalidateRow(null);
            setInvalidateReason('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invalidate this topic?</DialogTitle>
            <DialogDescription>
              All cached contexts and nodes under{' '}
              <span className="font-mono text-foreground">{invalidateRow?.topicSlug}</span>{' '}
              will be deleted. The audit log will record this action.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm">
              Reason{' '}
              <span className="text-muted-foreground/70 font-normal">(optional)</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="e.g. Phase 1 had a typo / regenerate after prompt edit"
              value={invalidateReason}
              onChange={(e) => setInvalidateReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setInvalidateRow(null);
                setInvalidateReason('');
              }}
              disabled={invalidating}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleInvalidate}
              disabled={invalidating}
              className="gap-2"
            >
              {invalidating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Invalidate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
