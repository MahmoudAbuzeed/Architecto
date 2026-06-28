import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { GENERATING_QUIPS, pickQuip } from '@/lib/quips';

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="border border-dashed border-border rounded-lg py-12 px-6 text-center space-y-3">
      {icon && <div className="flex justify-center text-muted-foreground/60">{icon}</div>}
      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-muted/30 border-b border-border">
        <div className="h-3 w-32 bg-muted rounded animate-pulse" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="px-4 py-3 border-b border-border last:border-b-0 flex items-center gap-3"
        >
          <div className="h-3 w-6 bg-muted rounded animate-pulse" />
          <div className="h-3 flex-1 bg-muted rounded animate-pulse" />
          <div className="h-3 w-16 bg-muted rounded animate-pulse" />
          <div className="h-3 w-20 bg-muted rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ witty = false }: { witty?: boolean }) {
  // Picked once per mount so the line stays stable while the spinner shows.
  const quip = witty ? pickQuip(GENERATING_QUIPS) : null;
  return (
    <div className="flex flex-col items-center justify-center gap-3 min-h-[50vh]">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      {quip && <p className="text-sm text-muted-foreground">{quip}</p>}
    </div>
  );
}
