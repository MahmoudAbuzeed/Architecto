import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Props {
  children: ReactNode;
  tone?: 'orange' | 'border';
  className?: string;
  withScanLines?: boolean;
}

// Now just a Card wrapper — kept so existing pages still compile.
export function HeroPanel({ children, className }: Props) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      {children}
    </Card>
  );
}
