import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: Props) {
  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div className="space-y-1">
        {eyebrow && (
          <div className="text-xs text-muted-foreground">{eyebrow}</div>
        )}
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  trailing?: ReactNode;
}

export function SectionHeader({ eyebrow, title, trailing }: SectionHeaderProps) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div className="space-y-0.5">
        {eyebrow && (
          <div className="text-xs text-muted-foreground">{eyebrow}</div>
        )}
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      </div>
      {trailing && (
        <div className="text-xs text-muted-foreground">{trailing}</div>
      )}
    </div>
  );
}
