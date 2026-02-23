import type { TechStack } from '@/types';
import {
  Monitor,
  Server,
  Database,
  Cloud,
  Activity,
  Shield,
  GitBranch,
  Lightbulb,
} from 'lucide-react';

interface TechStackPanelProps {
  techStack: TechStack;
}

const stackCategories = [
  { key: 'frontend'       as keyof TechStack, label: 'Frontend',                 icon: Monitor,   color: '#14b8a6', bg: 'rgba(20,184,166,0.06)' },
  { key: 'backend'        as keyof TechStack, label: 'Backend',                  icon: Server,    color: '#3b82f6', bg: 'rgba(59,130,246,0.06)' },
  { key: 'databases'      as keyof TechStack, label: 'Databases',                icon: Database,  color: '#10b981', bg: 'rgba(16,185,129,0.06)' },
  { key: 'infrastructure' as keyof TechStack, label: 'Infrastructure',           icon: Cloud,     color: '#8b5cf6', bg: 'rgba(139,92,246,0.06)' },
  { key: 'monitoring'     as keyof TechStack, label: 'Monitoring & Observability', icon: Activity, color: '#f59e0b', bg: 'rgba(245,158,11,0.06)' },
  { key: 'security'       as keyof TechStack, label: 'Security',                 icon: Shield,    color: '#ef4444', bg: 'rgba(239,68,68,0.06)' },
  { key: 'cicd'           as keyof TechStack, label: 'CI/CD & Deployment',       icon: GitBranch, color: '#ec4899', bg: 'rgba(236,72,153,0.06)' },
];

function getInitials(text: string): string {
  return text.split(/[\s,/+]+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');
}

export function TechStackPanel({ techStack }: TechStackPanelProps) {
  if (!techStack) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No tech stack data available.
      </p>
    );
  }

  const activeCategories = stackCategories.filter((c) => techStack[c.key]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {activeCategories.map((cat) => {
          const Icon = cat.icon;
          const value = techStack[cat.key] as string;
          return (
            <div
              key={cat.key}
              className="group rounded-xl border overflow-hidden hover:shadow-sm transition-shadow"
              style={{ borderLeftWidth: '4px', borderLeftColor: cat.color }}
            >
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cat.bg }}
                  >
                    <Icon className="w-5 h-5" style={{ color: cat.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                      {cat.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {value.split(/[,;]+/).map((tech, i) => {
                        const trimmed = tech.trim();
                        if (!trimmed) return null;
                        return (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg border bg-muted/30"
                          >
                            <span
                              className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                              style={{ backgroundColor: cat.color }}
                            >
                              {getInitials(trimmed)}
                            </span>
                            <span className="text-foreground/80">{trimmed}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {techStack.reasoning && (
        <div className="p-5 rounded-xl bg-gradient-to-r from-primary/5 via-background to-violet-500/5 border border-primary/15">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1.5">
                Why This Stack?
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {techStack.reasoning}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
