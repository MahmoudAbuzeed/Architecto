import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  label?: string;
}

export function HrOnlyBadge({ className, label = 'HR-only' }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-sm border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-1 py-px text-[9px] font-medium uppercase tracking-wide',
        className,
      )}
      title="Visible to HR / reviewers only — not shown to the candidate"
    >
      <Lock className="h-2.5 w-2.5" /> {label}
    </span>
  );
}
