import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Props {
  eyebrow?: string;
  title: string;
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
  height?: number;
}

export function ChartCard({ eyebrow, title, trailing, children, className, height = 280 }: Props) {
  return (
    <Card className={cn('overflow-hidden p-0', className)}>
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5 pb-3">
        <div className="space-y-0.5">
          {eyebrow && <div className="text-xs text-muted-foreground">{eyebrow}</div>}
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        </div>
        {trailing && <div className="text-xs text-muted-foreground">{trailing}</div>}
      </div>
      <div className="px-2 pb-4" style={{ height }}>
        {children}
      </div>
    </Card>
  );
}
