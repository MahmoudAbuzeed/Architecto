import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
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
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComponentsTableProps {
  components: DesignComponent[];
}

const typeConfig: Record<string, { color: string; bg: string; border: string; icon: typeof Server }> = {
  service:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.06)',  border: '#3b82f6', icon: Server },
  database:   { color: '#10b981', bg: 'rgba(16,185,129,0.06)', border: '#10b981', icon: Database },
  cache:      { color: '#f59e0b', bg: 'rgba(245,158,11,0.06)', border: '#f59e0b', icon: Zap },
  queue:      { color: '#8b5cf6', bg: 'rgba(139,92,246,0.06)', border: '#8b5cf6', icon: Mail },
  gateway:    { color: '#ef4444', bg: 'rgba(239,68,68,0.06)',  border: '#ef4444', icon: Globe },
  cdn:        { color: '#06b6d4', bg: 'rgba(6,182,212,0.06)',  border: '#06b6d4', icon: Cloud },
  storage:    { color: '#6366f1', bg: 'rgba(99,102,241,0.06)', border: '#6366f1', icon: HardDrive },
  monitoring: { color: '#ec4899', bg: 'rgba(236,72,153,0.06)', border: '#ec4899', icon: Activity },
  frontend:   { color: '#14b8a6', bg: 'rgba(20,184,166,0.06)', border: '#14b8a6', icon: Monitor },
  auth:       { color: '#f97316', bg: 'rgba(249,115,22,0.06)', border: '#f97316', icon: Shield },
};

const defaultConfig = { color: '#6b7280', bg: 'rgba(107,114,128,0.06)', border: '#6b7280', icon: Box };

function getConfig(type: string) {
  return typeConfig[type.toLowerCase()] || defaultConfig;
}

export function ComponentsTable({ components }: ComponentsTableProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  if (!components?.length) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No components data available.
      </p>
    );
  }

  const toggle = (name: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-muted-foreground">
          {components.length} component{components.length !== 1 ? 's' : ''} in this architecture
        </p>
        <button
          onClick={() => {
            if (expandedItems.size === components.length) {
              setExpandedItems(new Set());
            } else {
              setExpandedItems(new Set(components.map((c) => c.name)));
            }
          }}
          className="text-xs text-primary hover:underline"
        >
          {expandedItems.size === components.length ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {components.map((comp) => {
        const cfg = getConfig(comp.type);
        const Icon = cfg.icon;
        const isOpen = expandedItems.has(comp.name);

        return (
          <div
            key={comp.name}
            className="rounded-xl border overflow-hidden transition-all"
            style={{ borderLeftWidth: '4px', borderLeftColor: cfg.border }}
          >
            {/* Collapsed header row */}
            <button
              onClick={() => toggle(comp.name)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: cfg.bg }}
              >
                <Icon className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{comp.name}</p>
              </div>
              <Badge
                variant="outline"
                className="capitalize text-[10px] shrink-0"
                style={{ borderColor: cfg.color + '40', color: cfg.color }}
              >
                {comp.type}
              </Badge>
              <Badge variant="secondary" className="text-[10px] shrink-0">
                {comp.technology}
              </Badge>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200',
                  isOpen && 'rotate-180',
                )}
              />
            </button>

            {/* Expanded details */}
            <div
              className={cn(
                'grid transition-all duration-200 ease-in-out',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border/50">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {comp.description}
                  </p>

                  {comp.responsibilities?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                        Responsibilities
                      </p>
                      <div className="grid gap-1">
                        {comp.responsibilities.map((r, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <div
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                              style={{ backgroundColor: cfg.color }}
                            />
                            <span className="text-muted-foreground">{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    {comp.scalingApproach && (
                      <div className="flex-1 min-w-[180px]">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                          Scaling
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {comp.scalingApproach}
                        </p>
                      </div>
                    )}
                    {comp.failureMode && (
                      <div className="flex-1 min-w-[180px]">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                          Failure Mode
                        </p>
                        <p className="text-sm text-orange-600 dark:text-orange-400">
                          {comp.failureMode}
                        </p>
                      </div>
                    )}
                  </div>

                  {comp.communicatesWith?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                        Connections
                      </p>
                      <div className="flex items-center flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className="text-xs font-medium"
                          style={{ borderColor: cfg.color + '40', color: cfg.color }}
                        >
                          {comp.name}
                        </Badge>
                        {comp.communicatesWith.map((target) => (
                          <span key={target} className="contents">
                            <ArrowRight className="w-3 h-3 text-muted-foreground/50" />
                            <Badge variant="outline" className="text-xs">
                              {target}
                            </Badge>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
