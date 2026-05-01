import type { ReactNode } from 'react';
import { STATUS_CONFIG, type ScreeningStatus } from './screening-status';

type Props = {
  status: ScreeningStatus | string;
  size?: 'sm' | 'md';
  withIcon?: boolean;
  className?: string;
};

export function StatusPill({ status, size = 'sm', withIcon = true, className = '' }: Props): ReactNode {
  const cfg = STATUS_CONFIG[status as ScreeningStatus] ?? STATUS_CONFIG.PENDING;
  const Icon = cfg.Icon;
  const sz = size === 'md' ? 'text-xs px-2.5 py-1' : 'text-[10.5px] px-2 py-0.5';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border atelier-tint-${cfg.tone} ${sz} ${className}`}
      style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.02em' }}
    >
      {withIcon && <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} strokeWidth={1.75} />}
      <span className="font-medium uppercase">{cfg.label}</span>
    </span>
  );
}
