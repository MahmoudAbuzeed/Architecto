import { Badge } from '@/components/ui/badge';
import type { Tradeoff } from '@/types';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRightLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TradeoffsPanelProps {
  tradeoffs: Tradeoff[];
}

function getReversibilityLevel(text: string): { label: string; color: string; width: string } {
  const lower = text.toLowerCase();
  if (lower.includes('easy') || lower.includes('simple') || lower.includes('trivial')) {
    return { label: 'Easy', color: 'text-emerald-600 dark:text-emerald-400', width: 'w-1/3' };
  }
  if (lower.includes('hard') || lower.includes('difficult') || lower.includes('irreversible')) {
    return { label: 'Hard', color: 'text-red-600 dark:text-red-400', width: 'w-full' };
  }
  return { label: 'Medium', color: 'text-amber-600 dark:text-amber-400', width: 'w-2/3' };
}

export function TradeoffsPanel({ tradeoffs }: TradeoffsPanelProps) {
  if (!tradeoffs?.length) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No tradeoff analysis available.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {tradeoffs.length} architectural decision{tradeoffs.length !== 1 ? 's' : ''} analyzed
      </p>

      {tradeoffs.map((tradeoff, index) => (
        <div key={index} className="rounded-xl border overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-muted/30 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <ArrowRightLeft className="w-4 h-4 text-primary" />
            </div>
            <p className="text-sm font-semibold flex-1">{tradeoff.decision}</p>
            <Badge variant="outline" className="text-[10px] shrink-0">
              Decision #{index + 1}
            </Badge>
          </div>

          <div className="p-4 space-y-4">
            {/* Pros / Cons two-column layout */}
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Reasoning (pros) */}
              <div className="p-3 rounded-lg bg-emerald-500/[0.04] border border-emerald-500/15">
                <div className="flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Reasoning
                  </p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {tradeoff.reasoning}
                </p>
              </div>

              {/* Risks (cons) */}
              {tradeoff.risks && (
                <div className="p-3 rounded-lg bg-red-500/[0.04] border border-red-500/15">
                  <div className="flex items-center gap-1.5 mb-2">
                    <XCircle className="w-3.5 h-3.5 text-red-500" />
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                      Risks
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tradeoff.risks}
                  </p>
                </div>
              )}
            </div>

            {/* Alternatives dismissed */}
            {tradeoff.alternatives?.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Alternatives Considered
                </p>
                <div className="flex flex-wrap gap-2">
                  {tradeoff.alternatives.map((alt, i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded-lg bg-muted/50 border border-border/50 text-muted-foreground line-through decoration-muted-foreground/30"
                    >
                      {alt}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reversibility indicator */}
            {tradeoff.reversibility && (() => {
              const level = getReversibilityLevel(tradeoff.reversibility);
              return (
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Reversibility
                    </p>
                    <span className={cn('text-[10px] font-bold ml-auto', level.color)}>
                      {level.label}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted/80 overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        level.width,
                        level.label === 'Easy' && 'bg-emerald-500/60',
                        level.label === 'Medium' && 'bg-amber-500/60',
                        level.label === 'Hard' && 'bg-red-500/60',
                      )}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5 italic">
                    {tradeoff.reversibility}
                  </p>
                </div>
              );
            })()}
          </div>
        </div>
      ))}
    </div>
  );
}
