import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DesignComponent } from '@/types';
import {
  Server,
  Database,
  Zap,
  Mail,
  Globe,
  Cloud,
  HardDrive,
  Activity,
  Monitor,
  Shield,
  Box,
  ArrowRight,
} from 'lucide-react';

interface DataFlowDiagramProps {
  components: DesignComponent[];
  title?: string;
}

const typeConfig: Record<string, { color: string; bg: string; border: string; icon: typeof Server }> = {
  service:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.3)',  icon: Server },
  database:   { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.3)', icon: Database },
  cache:      { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.3)', icon: Zap },
  queue:      { color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.3)', icon: Mail },
  gateway:    { color: '#ef4444', bg: 'rgba(239,68,68,0.08)',  border: 'rgba(239,68,68,0.3)',  icon: Globe },
  cdn:        { color: '#06b6d4', bg: 'rgba(6,182,212,0.08)',  border: 'rgba(6,182,212,0.3)',  icon: Cloud },
  storage:    { color: '#6366f1', bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.3)', icon: HardDrive },
  monitoring: { color: '#ec4899', bg: 'rgba(236,72,153,0.08)', border: 'rgba(236,72,153,0.3)', icon: Activity },
  frontend:   { color: '#14b8a6', bg: 'rgba(20,184,166,0.08)', border: 'rgba(20,184,166,0.3)', icon: Monitor },
  auth:       { color: '#f97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.3)', icon: Shield },
};

const defaultConfig = { color: '#6b7280', bg: 'rgba(107,114,128,0.08)', border: 'rgba(107,114,128,0.3)', icon: Box };

function getConfig(type: string) {
  return typeConfig[type.toLowerCase()] || defaultConfig;
}

/** Extract a short technology label from potentially long tech descriptions */
function shortTechLabel(tech: string): string {
  if (!tech) return '';
  const dashIdx = tech.indexOf(' — ');
  if (dashIdx > 0 && dashIdx < 40) return tech.substring(0, dashIdx);
  const commaIdx = tech.indexOf(',');
  if (commaIdx > 0 && commaIdx < 40) return tech.substring(0, commaIdx);
  if (tech.length > 30) return tech.substring(0, 28) + '...';
  return tech;
}

type ColumnKey = 'ingress' | 'processing' | 'storage';

function classifyColumn(type: string): ColumnKey {
  const t = type.toLowerCase();
  if (['gateway', 'cdn', 'frontend', 'client', 'loadbalancer', 'load_balancer', 'auth'].includes(t)) return 'ingress';
  if (['database', 'cache', 'queue', 'storage', 'message_broker', 'messagebroker'].includes(t)) return 'storage';
  return 'processing';
}

const columnMeta: Record<ColumnKey, { label: string; color: string }> = {
  ingress:    { label: 'Ingress', color: '#ef4444' },
  processing: { label: 'Processing', color: '#3b82f6' },
  storage:    { label: 'Data Stores', color: '#10b981' },
};

function deriveFlowLabel(from: DesignComponent, to: DesignComponent): string {
  const toType = to.type.toLowerCase();
  if (toType === 'database' || toType === 'storage') return 'read/write';
  if (toType === 'cache') return 'get/set';
  if (toType === 'queue' || toType === 'message_broker' || toType === 'messagebroker') return 'publish';
  if (toType === 'gateway' || toType === 'cdn') return 'request';

  const fromType = from.type.toLowerCase();
  if (fromType === 'queue' || fromType === 'message_broker' || fromType === 'messagebroker') return 'consume';
  if (fromType === 'gateway') return 'route';
  return 'data';
}

export function DataFlowDiagram({ components, title }: DataFlowDiagramProps) {
  const columns = useMemo(() => {
    const grouped: Record<ColumnKey, DesignComponent[]> = { ingress: [], processing: [], storage: [] };
    components.forEach((c) => grouped[classifyColumn(c.type)].push(c));
    return grouped;
  }, [components]);

  const nameMap = useMemo(() => new Map(components.map((c) => [c.name, c])), [components]);

  if (!components.length) return null;

  const activeColumns = (['ingress', 'processing', 'storage'] as ColumnKey[]).filter((k) => columns[k].length > 0);

  return (
    <Card>
      {title && (
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="flex items-stretch gap-2 overflow-x-auto">
          {activeColumns.map((colKey, colIdx) => {
            const meta = columnMeta[colKey];
            return (
              <div key={colKey} className="flex items-stretch gap-2">
                <div className="flex-1 min-w-[180px] space-y-3">
                  {/* Column header */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                      {meta.label}
                    </span>
                  </div>

                  {/* Component cards */}
                  <div className="space-y-2.5">
                    {columns[colKey].map((comp) => {
                      const cfg = getConfig(comp.type);
                      const Icon = cfg.icon;
                      const targets = comp.communicatesWith?.filter(
                        (t) => nameMap.has(t) && t !== comp.name,
                      ) ?? [];
                      const techLabel = shortTechLabel(comp.technology);

                      return (
                        <div
                          key={comp.name}
                          className="rounded-xl border-2 p-3 transition-all hover:shadow-md cursor-default"
                          style={{ borderColor: cfg.border, backgroundColor: cfg.bg }}
                          title={comp.description || comp.technology}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ backgroundColor: cfg.color + '1a' }}
                            >
                              <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold leading-tight truncate">{comp.name}</p>
                              <span
                                className="text-[9px] px-1.5 py-px rounded-full font-medium inline-block mt-0.5 max-w-full truncate"
                                style={{ backgroundColor: cfg.color + '15', color: cfg.color }}
                              >
                                {techLabel}
                              </span>
                            </div>
                          </div>

                          {comp.responsibilities?.length > 0 && (
                            <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed line-clamp-1">
                              {comp.responsibilities[0]}
                            </p>
                          )}

                          {/* Inline flow connections */}
                          {targets.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-border/30">
                              {targets.slice(0, 3).map((t) => {
                                const targetComp = nameMap.get(t);
                                const label = targetComp ? deriveFlowLabel(comp, targetComp) : 'data';
                                return (
                                  <span
                                    key={t}
                                    className="text-[8px] px-1.5 py-0.5 rounded-md border border-border/60 text-muted-foreground flex items-center gap-0.5"
                                    title={`${label} → ${t}`}
                                  >
                                    <span className="opacity-60">{label}</span>
                                    <span>→</span>
                                    <span className="font-medium truncate max-w-[60px]">{t}</span>
                                  </span>
                                );
                              })}
                              {targets.length > 3 && (
                                <span className="text-[8px] px-1.5 py-0.5 rounded-md border border-border text-muted-foreground">
                                  +{targets.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Arrow between columns */}
                {colIdx < activeColumns.length - 1 && (
                  <div className="flex items-center px-1 shrink-0">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-px h-6 bg-muted-foreground/20" />
                      <ArrowRight className="w-4 h-4 text-muted-foreground/40" />
                      <div className="w-px h-6 bg-muted-foreground/20" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Flow direction indicator */}
        <div className="flex items-center justify-center gap-2 mt-4 pt-3 border-t">
          <span className="text-[10px] text-muted-foreground font-medium">Data flows</span>
          <div className="flex items-center gap-1">
            {activeColumns.map((col, i) => (
              <span key={col} className="flex items-center gap-1">
                <span className="text-[10px] font-semibold" style={{ color: columnMeta[col].color }}>
                  {columnMeta[col].label}
                </span>
                {i < activeColumns.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-muted-foreground/40" />
                )}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
