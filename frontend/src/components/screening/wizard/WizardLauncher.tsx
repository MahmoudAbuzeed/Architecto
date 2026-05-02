import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Props {
  onClick: () => void;
  /** Short label shown next to the icon. Defaults to "Wizard". */
  label?: string;
  /** Tooltip text. */
  title?: string;
  /** Compact icon-only mode (good for inline next to inputs). */
  compact?: boolean;
  /** Visually highlight the launcher when the wizard is open / has changes. */
  active?: boolean;
  className?: string;
}

/**
 * The "✨ Wizard" button. Drop one next to any free-text field; the parent
 * owns the `useAiWizard` instance and toggles the Sheet via its onClick.
 */
export function WizardLauncher({ onClick, label = 'Wizard', title, compact, active, className }: Props) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={onClick}
      title={title ?? 'Open the AI servant'}
      aria-label={title ?? 'Open the AI servant'}
      className={cn(
        'gap-1.5 border-amber-500/40 text-amber-700 hover:bg-amber-500/10 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300',
        active && 'border-amber-500/70 bg-amber-500/10',
        compact ? 'h-7 px-2 text-[10.5px]' : 'h-8 px-2.5 text-[11px]',
        className,
      )}
    >
      <Sparkles className={cn(compact ? 'h-3 w-3' : 'h-3.5 w-3.5')} />
      {!compact && <span className="font-medium tracking-wide uppercase">{label}</span>}
      {compact && <span className="sr-only">{label}</span>}
    </Button>
  );
}
