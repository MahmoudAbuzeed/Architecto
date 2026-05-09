import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  Eye,
  Flame,
  Loader2,
  RefreshCw,
  RotateCw,
  Trash2,
  Zap,
} from 'lucide-react';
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

// ─── Types ─────────────────────────────────────────────────────────────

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

// ─── Animated count-up component ───────────────────────────────────────

function MonoCount({ value, className = '' }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { duration: 1400, bounce: 0 });
  const display = useTransform(spring, (latest) => Math.round(latest).toLocaleString('en-US'));

  useEffect(() => {
    if (inView) motionValue.set(value);
  }, [inView, motionValue, value]);

  return (
    <motion.span ref={ref} className={className} style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}>
      <motion.span>{display}</motion.span>
    </motion.span>
  );
}

// ─── Live "RECORDING" pulse ────────────────────────────────────────────

function LivePulse({ syncedAt }: { syncedAt: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const elapsed = syncedAt ? Math.max(0, Math.floor((now - syncedAt) / 1000)) : null;
  return (
    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em]" style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}>
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-orange-500" />
      </span>
      <span className="text-muted-foreground">
        Recording · last sync{' '}
        <span className="text-foreground">{elapsed === null ? '—' : `${elapsed}s ago`}</span>
      </span>
    </div>
  );
}

// ─── KPI cell — small instrumentation panel ────────────────────────────

function StatCell({
  label,
  value,
  unit,
  caption,
  highlight,
}: {
  label: string;
  value: number;
  unit?: string;
  caption?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col gap-1.5 px-5 py-4 ${
        highlight ? 'bg-orange-500/5' : ''
      }`}
    >
      <div
        className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
      >
        {label}
      </div>
      <div className="flex items-baseline gap-1.5">
        <MonoCount
          value={value}
          className={`text-2xl font-semibold tabular-nums ${
            highlight ? 'text-orange-500' : 'text-foreground'
          }`}
        />
        {unit && (
          <span
            className="text-[11px] text-muted-foreground"
            style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
          >
            {unit}
          </span>
        )}
      </div>
      {caption && (
        <div
          className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80"
          style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}

// ─── The "Ladder" — custom horizontal heat chart ──────────────────────

function HotPathsLadder({
  rows,
  onSelect,
}: {
  rows: ContextRow[];
  onSelect: (slug: string) => void;
}) {
  const max = Math.max(1, ...rows.map((r) => r.totalHits));
  // Group by topicSlug for the ladder so multi-context topics surface together
  const aggregated = useMemo(() => {
    const map = new Map<string, { slug: string; hits: number; nodes: number; entries: number }>();
    for (const r of rows) {
      const existing = map.get(r.topicSlug);
      if (existing) {
        existing.hits += r.totalHits;
        existing.nodes += r.totalNodes;
        existing.entries += 1;
      } else {
        map.set(r.topicSlug, {
          slug: r.topicSlug,
          hits: r.totalHits,
          nodes: r.totalNodes,
          entries: 1,
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 10);
  }, [rows]);

  if (aggregated.length === 0) {
    return (
      <div className="border border-dashed border-border/60 rounded-md py-16 text-center text-sm text-muted-foreground">
        No cache hits recorded yet. Run a learn session to seed the tree.
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {aggregated.map((row, idx) => {
        const ratio = row.hits / max;
        return (
          <motion.button
            key={row.slug}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.04, duration: 0.4, ease: 'easeOut' }}
            onClick={() => onSelect(row.slug)}
            className="group w-full text-left grid items-center gap-3 px-2 py-2.5 rounded-md hover:bg-muted/40 transition-colors"
            style={{ gridTemplateColumns: '2.5rem minmax(12rem, 1fr) 1fr auto' }}
          >
            {/* rank */}
            <span
              className="text-[11px] tabular-nums text-muted-foreground/80 group-hover:text-orange-500 transition-colors"
              style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
            >
              {String(idx + 1).padStart(2, '0')}
            </span>

            {/* slug */}
            <span className="text-sm font-medium truncate">
              {row.slug}
              {row.entries > 1 && (
                <span
                  className="ml-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
                  style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
                >
                  ×{row.entries}
                </span>
              )}
            </span>

            {/* heat bar */}
            <div className="relative h-5 rounded-sm bg-muted/40 overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500 via-orange-500 to-amber-400"
                initial={{ width: 0 }}
                animate={{ width: `${ratio * 100}%` }}
                transition={{ delay: 0.1 + idx * 0.04, duration: 0.7, ease: 'easeOut' }}
                style={{ opacity: 0.55 + ratio * 0.45 }}
              />
              {/* scan-line texture */}
              <div
                className="absolute inset-0 opacity-30 pointer-events-none"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0 6px, rgba(0,0,0,0.06) 6px 7px)',
                }}
              />
            </div>

            {/* counts */}
            <div className="flex items-baseline gap-3 pl-2">
              <span
                className="text-sm tabular-nums text-foreground font-semibold"
                style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
              >
                {row.hits.toLocaleString()}
              </span>
              <span
                className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
                style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
              >
                hits · {row.nodes} nodes
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/0 group-hover:text-orange-500 transition-colors" />
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

// ─── The Context Ledger — dense data table ────────────────────────────

function ContextLedger({
  rows,
  onView,
  onInvalidate,
}: {
  rows: ContextRow[];
  onView: (row: ContextRow) => void;
  onInvalidate: (row: ContextRow) => void;
}) {
  const monoStyle = { fontFamily: 'JetBrains Mono, ui-monospace, monospace' } as const;
  return (
    <div className="border border-border rounded-md overflow-hidden">
      <div
        className="grid items-center px-4 py-2.5 bg-muted/30 border-b border-border text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        style={{
          ...monoStyle,
          gridTemplateColumns: 'minmax(13rem,1.6fr) 6rem 4rem 6rem 6rem 5rem 5rem 7rem 6rem',
        }}
      >
        <span>Topic Slug</span>
        <span>Level</span>
        <span>Lang</span>
        <span>Difficulty</span>
        <span>Type</span>
        <span className="text-right">Nodes</span>
        <span className="text-right">Hits</span>
        <span>Created</span>
        <span className="text-right">Actions</span>
      </div>
      {rows.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">No contexts yet.</div>
      ) : (
        rows.map((row, idx) => (
          <motion.div
            key={row.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: idx * 0.02, duration: 0.3 }}
            className="grid items-center px-4 py-3 border-b border-border/60 last:border-b-0 hover:bg-muted/20 transition-colors"
            style={{
              gridTemplateColumns:
                'minmax(13rem,1.6fr) 6rem 4rem 6rem 6rem 5rem 5rem 7rem 6rem',
            }}
          >
            <button
              className="text-sm font-medium text-left truncate hover:text-orange-500 transition-colors"
              onClick={() => onView(row)}
              title={row.topicSlug}
            >
              {row.topicSlug}
            </button>
            <span className="text-xs" style={monoStyle}>
              <LevelChip level={row.level} />
            </span>
            <span className="text-xs uppercase text-muted-foreground" style={monoStyle}>
              {row.language}
            </span>
            <span className="text-xs text-muted-foreground" style={monoStyle}>
              {row.difficulty ?? '—'}
            </span>
            <span>
              <TypeChip isDeepDive={row.isDeepDive} isGenerated={row.isGeneratedTopic} />
            </span>
            <span className="text-sm text-right tabular-nums text-muted-foreground" style={monoStyle}>
              {row.totalNodes.toLocaleString()}
            </span>
            <span
              className="text-sm text-right tabular-nums font-semibold"
              style={{ ...monoStyle, color: row.totalHits > 0 ? 'oklch(0.72 0.19 50)' : undefined }}
            >
              {row.totalHits.toLocaleString()}
            </span>
            <span className="text-[11px] text-muted-foreground" style={monoStyle}>
              {formatRelativeTerse(row.createdAt)}
            </span>
            <div className="flex items-center gap-1 justify-end">
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
                onClick={() => onView(row)}
                title="View"
              >
                <Eye className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                onClick={() => onInvalidate(row)}
                title="Invalidate"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
        ))
      )}
    </div>
  );
}

function LevelChip({ level }: { level: string }) {
  const tone =
    level === 'BEGINNER'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : level === 'INTERMEDIATE'
      ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
      : 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] uppercase tracking-[0.14em] ${tone}`}
      style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace' }}
    >
      {level.slice(0, 4)}
    </span>
  );
}

function TypeChip({ isDeepDive, isGenerated }: { isDeepDive: boolean; isGenerated: boolean }) {
  const monoStyle = { fontFamily: 'JetBrains Mono, ui-monospace, monospace' } as const;
  if (isDeepDive)
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] uppercase tracking-[0.14em] bg-orange-500/10 text-orange-600 dark:text-orange-400"
        style={monoStyle}
      >
        Deep
      </span>
    );
  if (isGenerated)
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] uppercase tracking-[0.14em] bg-pink-500/10 text-pink-600 dark:text-pink-400"
        style={monoStyle}
      >
        Gen
      </span>
    );
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] uppercase tracking-[0.14em] bg-muted text-muted-foreground"
      style={monoStyle}
    >
      Teach
    </span>
  );
}

function formatRelativeTerse(iso: string): string {
  const t = new Date(iso).getTime();
  const diff = Date.now() - t;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d`;
  return `${Math.floor(day / 30)}mo`;
}

// ─── Main page ─────────────────────────────────────────────────────────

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

  // Drill-down loader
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!data) return null;

  const monoStyle = { fontFamily: 'JetBrains Mono, ui-monospace, monospace' } as const;
  // Hit ratio: hits / (hits + nodes-as-misses). Each node was at least one miss
  // when first written; subsequent visits to it are hits. So ratio = hits / (hits + nodes).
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

  return (
    <div className="space-y-8 pb-12">
      {/* ─── Header strip ─── */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div className="space-y-1.5">
          <div
            className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground"
            style={monoStyle}
          >
            Learn · AI · Cache / Stats
          </div>
          <h1
            className="text-3xl font-light leading-none tracking-tight"
            style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif', fontVariationSettings: '"opsz" 144' }}
          >
            Cache Engine
          </h1>
          <p className="text-sm text-muted-foreground max-w-xl">
            Live readout of the conversation-tree cache. Each hit is one Claude call avoided —
            credits are charged identically to the user.
          </p>
        </div>

        <div className="flex items-center gap-4">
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
            <span style={monoStyle} className="text-xs uppercase tracking-[0.14em]">
              Sync
            </span>
          </Button>
        </div>
      </div>

      {/* ─── Hero panel ─── */}
      <div
        className="relative border border-dashed border-orange-500/40 rounded-md overflow-hidden"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent 0 23px, rgba(255,255,255,0.015) 23px 24px)',
        }}
      >
        {/* corner ticks */}
        <CornerTicks />

        <div className="grid lg:grid-cols-[2fr_3fr] divide-y lg:divide-y-0 lg:divide-x divide-border/60">
          {/* big counter */}
          <div className="px-8 py-10 flex flex-col gap-3 justify-between">
            <div className="space-y-2">
              <div
                className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-muted-foreground"
                style={monoStyle}
              >
                <Flame className="h-3 w-3 text-orange-500" />
                Calls Avoided · Cumulative
              </div>
              <div className="flex items-baseline gap-3">
                <MonoCount
                  value={data.totalHits}
                  className="text-7xl font-bold tracking-tight text-foreground tabular-nums leading-none"
                />
                <span
                  className="text-sm uppercase tracking-[0.22em] text-muted-foreground"
                  style={monoStyle}
                >
                  hits
                </span>
              </div>
              <div className="text-xs text-muted-foreground max-w-md">
                Approximate Claude API calls served from DB instead of the Anthropic API since
                the cache was deployed.
              </div>
            </div>

            <div
              className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-orange-600 dark:text-orange-500"
              style={monoStyle}
            >
              <Zap className="h-3 w-3" />
              Hit ratio{' '}
              <span className="text-foreground tabular-nums">
                {hitRatioPct.toFixed(1)}%
              </span>
              <span className="text-muted-foreground/70">/ steady state</span>
            </div>
          </div>

          {/* satellite stats */}
          <div className="grid grid-cols-3 divide-x divide-border/60">
            <StatCell
              label="Contexts"
              value={data.contexts}
              caption="Topic × Level × Lang × Diff"
            />
            <StatCell label="Nodes" value={data.nodes} caption="Cached AI responses" />
            <StatCell
              label="Avoided"
              value={data.totalHits}
              caption="≈ Claude calls"
              highlight
            />
          </div>
        </div>
      </div>

      {/* ─── Hot Paths ladder ─── */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <div className="space-y-0.5">
            <div
              className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground"
              style={monoStyle}
            >
              Hot Paths · Top 10 by Hits
            </div>
            <h2
              className="text-xl font-light tracking-tight"
              style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
            >
              The Ladder
            </h2>
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
            style={monoStyle}
          >
            click row → drill in
          </div>
        </div>
        <HotPathsLadder rows={data.topContexts} onSelect={(slug) => setDrillSlug(slug)} />
      </section>

      {/* ─── Context Ledger ─── */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <div className="space-y-0.5">
            <div
              className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground"
              style={monoStyle}
            >
              Context Ledger
            </div>
            <h2
              className="text-xl font-light tracking-tight"
              style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
            >
              All cached contexts
            </h2>
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
            style={monoStyle}
          >
            {data.topContexts.length} rows · sorted by hits
          </div>
        </div>
        <ContextLedger
          rows={data.topContexts}
          onView={(row) => setDrillSlug(row.topicSlug)}
          onInvalidate={(row) => setInvalidateRow(row)}
        />
      </section>

      {/* ─── Drill-down sheet ─── */}
      <Sheet open={!!drillSlug} onOpenChange={(open) => !open && setDrillSlug(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto p-0">
          <div className="px-6 pt-6 pb-4 border-b border-border">
            <SheetHeader className="space-y-1.5 p-0">
              <div
                className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground"
                style={monoStyle}
              >
                Topic · Drill Down
              </div>
              <SheetTitle
                className="text-xl font-light tracking-tight"
                style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
              >
                {drillSlug}
              </SheetTitle>
            </SheetHeader>
          </div>

          {drillLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : drillData ? (
            <div className="px-6 py-6 space-y-6">
              <div className="grid grid-cols-3 gap-px bg-border rounded-md overflow-hidden border border-border">
                <div className="bg-background px-4 py-3">
                  <div
                    className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                    style={monoStyle}
                  >
                    Contexts
                  </div>
                  <div
                    className="text-2xl font-semibold tabular-nums mt-1"
                    style={monoStyle}
                  >
                    {drillData.contexts}
                  </div>
                </div>
                <div className="bg-background px-4 py-3">
                  <div
                    className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                    style={monoStyle}
                  >
                    Nodes
                  </div>
                  <div
                    className="text-2xl font-semibold tabular-nums mt-1"
                    style={monoStyle}
                  >
                    {drillData.totalNodes}
                  </div>
                </div>
                <div className="bg-background px-4 py-3">
                  <div
                    className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                    style={monoStyle}
                  >
                    Hits
                  </div>
                  <div
                    className="text-2xl font-semibold tabular-nums mt-1 text-orange-500"
                    style={monoStyle}
                  >
                    {drillData.totalHits}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div
                  className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
                  style={monoStyle}
                >
                  Variants
                </div>
                <div className="space-y-1.5">
                  {drillData.breakdown.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-border bg-muted/20"
                    >
                      <LevelChip level={b.level} />
                      <span
                        className="text-xs uppercase text-muted-foreground"
                        style={monoStyle}
                      >
                        {b.language}
                      </span>
                      {b.difficulty && (
                        <Badge variant="outline" className="text-[10px] uppercase tracking-[0.14em]">
                          {b.difficulty}
                        </Badge>
                      )}
                      <TypeChip isDeepDive={b.isDeepDive} isGenerated={b.isGeneratedTopic} />
                      <div className="ml-auto flex items-baseline gap-3">
                        <span
                          className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
                          style={monoStyle}
                        >
                          {b._count?.nodes ?? b.totalNodes} nodes
                        </span>
                        <span
                          className="text-sm font-semibold tabular-nums text-orange-500"
                          style={monoStyle}
                        >
                          {b.totalHits.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-border space-y-3">
                <div
                  className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
                  style={monoStyle}
                >
                  Danger Zone
                </div>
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
                  <span style={monoStyle} className="text-xs uppercase tracking-[0.14em]">
                    Invalidate all variants of this topic
                  </span>
                </Button>
                <p className="text-[11px] text-muted-foreground">
                  Removes every cached context for{' '}
                  <span className="font-medium">{drillData.topicSlug}</span> from the DB. Future
                  learners will hit Claude until the cache repopulates.
                </p>
              </div>
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-sm text-muted-foreground">
              No data for this topic yet.
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* ─── Invalidate confirm dialog ─── */}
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
            <div
              className="text-[10px] uppercase tracking-[0.24em] text-destructive"
              style={monoStyle}
            >
              Cache · Invalidation
            </div>
            <DialogTitle
              className="text-xl font-light tracking-tight"
              style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
            >
              Invalidate this topic?
            </DialogTitle>
            <DialogDescription>
              All cached contexts and nodes under{' '}
              <span className="font-mono text-foreground">{invalidateRow?.topicSlug}</span> will be
              deleted. Audit log will record this action.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-xs uppercase tracking-[0.16em]">
              Reason <span className="text-muted-foreground/70">(optional)</span>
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

// ─── Decorative corner ticks for the hero panel ───────────────────────

function CornerTicks() {
  const tick = 'absolute h-3 w-3 border-orange-500/60';
  return (
    <>
      <div className={`${tick} top-0 left-0 border-t border-l`} />
      <div className={`${tick} top-0 right-0 border-t border-r`} />
      <div className={`${tick} bottom-0 left-0 border-b border-l`} />
      <div className={`${tick} bottom-0 right-0 border-b border-r`} />
    </>
  );
}
