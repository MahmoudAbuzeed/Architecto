import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import type { DatabaseDesign } from '@/types';
import { cn } from '@/lib/utils';
import {
  Database,
  ChevronDown,
  HardDrive,
  Shield,
  TrendingUp,
  Lightbulb,
} from 'lucide-react';

interface DatabaseDesignPanelProps {
  databaseDesign: DatabaseDesign;
}

const dbTypeColors: Record<string, { color: string; bg: string }> = {
  postgresql: { color: '#336791', bg: 'rgba(51,103,145,0.08)' },
  postgres:   { color: '#336791', bg: 'rgba(51,103,145,0.08)' },
  mysql:      { color: '#4479A1', bg: 'rgba(68,121,161,0.08)' },
  mongodb:    { color: '#47A248', bg: 'rgba(71,162,72,0.08)' },
  redis:      { color: '#DC382D', bg: 'rgba(220,56,45,0.08)' },
  dynamodb:   { color: '#4053D6', bg: 'rgba(64,83,214,0.08)' },
  cassandra:  { color: '#1287B1', bg: 'rgba(18,135,177,0.08)' },
  elasticsearch: { color: '#FEC514', bg: 'rgba(254,197,20,0.08)' },
};

const defaultDbColor = { color: '#6b7280', bg: 'rgba(107,114,128,0.08)' };

function getDbColor(type: string) {
  const key = type.toLowerCase().replace(/\s+/g, '');
  return Object.entries(dbTypeColors).find(([k]) => key.includes(k))?.[1] || defaultDbColor;
}

export function DatabaseDesignPanel({ databaseDesign }: DatabaseDesignPanelProps) {
  const [expandedDbs, setExpandedDbs] = useState<Set<string>>(new Set());

  if (!databaseDesign) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No database design data available.
      </p>
    );
  }

  const toggle = (name: string) => {
    setExpandedDbs((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {databaseDesign.recommendation && (
        <div className="flex gap-3 items-start p-4 rounded-xl bg-gradient-to-r from-blue-500/5 to-violet-500/5 border border-blue-500/15">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
              Strategy Overview
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {databaseDesign.recommendation}
            </p>
          </div>
        </div>
      )}

      {databaseDesign.databases?.map((db) => {
        const dbColor = getDbColor(db.type);
        const isOpen = expandedDbs.has(db.name);

        return (
          <div
            key={db.name}
            className="rounded-xl border overflow-hidden"
            style={{ borderLeftWidth: '4px', borderLeftColor: dbColor.color }}
          >
            <button
              onClick={() => toggle(db.name)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: dbColor.bg }}
              >
                <Database className="w-5 h-5" style={{ color: dbColor.color }} />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-semibold truncate">{db.name}</p>
                <p className="text-xs text-muted-foreground truncate">{db.purpose}</p>
              </div>
              <Badge
                variant="outline"
                className="text-[10px] shrink-0"
                style={{ borderColor: dbColor.color + '40', color: dbColor.color }}
              >
                {db.type}
              </Badge>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200',
                  isOpen && 'rotate-180',
                )}
              />
            </button>

            <div className={cn(
              'grid transition-all duration-200 ease-in-out',
              isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            )}>
              <div className="overflow-hidden">
                <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border/50">
                  {db.schema && (
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
                        <HardDrive className="w-3 h-3" />
                        Schema
                      </p>
                      <pre className="text-xs bg-muted/50 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono border border-border/30 leading-relaxed">
                        {db.schema}
                      </pre>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {db.scalingStrategy && (
                      <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 flex items-center gap-1.5">
                          <TrendingUp className="w-3 h-3" />
                          Scaling Strategy
                        </p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {db.scalingStrategy}
                        </p>
                      </div>
                    )}
                    {db.backupStrategy && (
                      <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 flex items-center gap-1.5">
                          <Shield className="w-3 h-3" />
                          Backup Strategy
                        </p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {db.backupStrategy}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
