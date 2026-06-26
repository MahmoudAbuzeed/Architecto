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
  ArrowDown,
} from 'lucide-react';

interface ArchitectureDiagramProps {
  components: DesignComponent[];
  title?: string;
}

const typeConfig: Record<string, { color: string; bg: string; border: string; icon: typeof Server }> = {
  service:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.25)',  icon: Server },
  database:   { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)', icon: Database },
  cache:      { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)', icon: Zap },
  queue:      { color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.25)', icon: Mail },
  gateway:    { color: '#ef4444', bg: 'rgba(239,68,68,0.08)',  border: 'rgba(239,68,68,0.25)',  icon: Globe },
  cdn:        { color: '#06b6d4', bg: 'rgba(6,182,212,0.08)',  border: 'rgba(6,182,212,0.25)',  icon: Cloud },
  storage:    { color: '#6366f1', bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.25)', icon: HardDrive },
  monitoring: { color: '#ec4899', bg: 'rgba(236,72,153,0.08)', border: 'rgba(236,72,153,0.25)', icon: Activity },
  frontend:   { color: '#14b8a6', bg: 'rgba(20,184,166,0.08)', border: 'rgba(20,184,166,0.25)', icon: Monitor },
  auth:       { color: '#f97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.25)', icon: Shield },
};

const defaultConfig = { color: '#6b7280', bg: 'rgba(107,114,128,0.08)', border: 'rgba(107,114,128,0.25)', icon: Box };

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

type LayerKey = 'clients' | 'services' | 'data';

function classifyLayer(type: string): LayerKey {
  const t = type.toLowerCase();
  if (['gateway', 'cdn', 'frontend', 'client', 'loadbalancer', 'load_balancer'].includes(t)) return 'clients';
  if (['database', 'cache', 'queue', 'storage', 'message_broker', 'messagebroker'].includes(t)) return 'data';
  return 'services';
}

const layerLabels: Record<LayerKey, string> = {
  clients: 'Edge / Gateway',
  services: 'Application Services',
  data: 'Data & Infrastructure',
};

const layerColors: Record<LayerKey, string> = {
  clients: 'border-red-500/20 bg-red-500/[0.02]',
  services: 'border-blue-500/20 bg-blue-500/[0.02]',
  data: 'border-green-500/20 bg-green-500/[0.02]',
};

export function ArchitectureDiagram({ components, title }: ArchitectureDiagramProps) {
  const layers = useMemo(() => {
    const grouped: Record<LayerKey, DesignComponent[]> = { clients: [], services: [], data: [] };
    components.forEach((c) => grouped[classifyLayer(c.type)].push(c));
    return grouped;
  }, [components]);

  const componentNames = useMemo(() => new Set(components.map((c) => c.name)), [components]);

  if (!components.length) return null;

  const activeLayerKeys = (['clients', 'services', 'data'] as LayerKey[]).filter((k) => layers[k].length > 0);

  return (
    <Card>
      {title && (
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-2">
          {activeLayerKeys.map((layerKey, layerIdx) => (
            <div key={layerKey}>
              <div className={`rounded-xl border-2 border-dashed p-4 ${layerColors[layerKey]}`}>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-3">
                  {layerLabels[layerKey]}
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  {layers[layerKey].map((comp) => {
                    const cfg = getConfig(comp.type);
                    const Icon = cfg.icon;
                    const targets = comp.communicatesWith?.filter((t) => componentNames.has(t) && t !== comp.name) ?? [];
                    const techLabel = shortTechLabel(comp.technology);

                    return (
                      <div
                        key={comp.name}
                        className="flex flex-col items-center gap-1.5 rounded-xl border-2 px-4 py-3 min-w-[130px] max-w-[180px] transition-all hover:shadow-md cursor-default"
                        style={{ borderColor: cfg.border, backgroundColor: cfg.bg }}
                        title={comp.description || comp.technology}
                      >
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: cfg.color + '1a' }}
                        >
                          <Icon className="w-5 h-5" style={{ color: cfg.color }} />
                        </div>
                        <p className="text-xs font-semibold text-center leading-tight truncate w-full">
                          {comp.name}
                        </p>
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium text-center max-w-full truncate"
                          style={{ backgroundColor: cfg.color + '15', color: cfg.color }}
                        >
                          {techLabel}
                        </span>

                        {/* Compact description */}
                        {(comp.responsibilities?.length > 0 || comp.description) && (
                          <p className="text-[10px] text-muted-foreground text-center leading-relaxed line-clamp-2 w-full">
                            {comp.responsibilities?.[0] || comp.description?.substring(0, 80)}
                          </p>
                        )}

                        {/* Inline connection badges */}
                        {targets.length > 0 && (
                          <div className="flex flex-wrap gap-1 justify-center mt-1">
                            {targets.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                title={`Connects to ${t}`}
                                className="text-[8px] px-1.5 py-0.5 rounded-full border border-border/60 text-muted-foreground flex items-center gap-0.5"
                              >
                                <span>→</span>
                                <span className="truncate max-w-[60px]">{t}</span>
                              </span>
                            ))}
                            {targets.length > 3 && (
                              <span
                                title={`Also connects to:\n${targets.slice(3).map((t) => `→ ${t}`).join('\n')}`}
                                className="text-[8px] px-1.5 py-0.5 rounded-full border border-border text-muted-foreground cursor-help"
                              >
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

              {/* Arrow between layers */}
              {layerIdx < activeLayerKeys.length - 1 && (
                <div className="flex justify-center py-1">
                  <div className="flex flex-col items-center">
                    <div className="w-px h-2 bg-muted-foreground/30" />
                    <ArrowDown className="w-4 h-4 text-muted-foreground/40" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t">
          {Object.entries(typeConfig)
            .filter(([type]) => components.some((c) => c.type.toLowerCase() === type))
            .map(([type, cfg]) => (
              <div key={type} className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cfg.color }} />
                <span className="capitalize text-muted-foreground">{type}</span>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
