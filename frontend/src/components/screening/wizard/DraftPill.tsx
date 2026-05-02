import { Sparkles, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Props {
  /** "quiz", "culture values", etc — used in the pill copy. */
  friendlyName: string;
  onUndo: () => void;
  /** Animate the badge while patches are still streaming in. */
  streamingPatch?: boolean;
  className?: string;
}

/**
 * Inline pill that overlays a field that the wizard has just changed.
 * Communicates "this is a draft, the model wrote it, click Save to keep
 * it or Undo to revert".
 */
export function DraftPill({ friendlyName, onUndo, streamingPatch, className }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-amber-800 dark:text-amber-300',
        streamingPatch && 'animate-pulse',
        className,
      )}
    >
      <Sparkles className="h-2.5 w-2.5" />
      <span>servant draft · {friendlyName}</span>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={onUndo}
        className="h-5 px-1.5 text-[10px] font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
      >
        <Undo2 className="h-2.5 w-2.5 mr-0.5" /> Undo
      </Button>
    </div>
  );
}

/**
 * Wrap any element with a dotted ring to mark it as containing wizard
 * draft content. Use sparingly — most surfaces only need the pill.
 */
export function DraftFieldRing({
  active,
  streamingPatch,
  children,
  className,
}: {
  active: boolean;
  streamingPatch?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'transition-shadow rounded-md',
        active &&
          'ring-2 ring-amber-500/50 ring-offset-1 ring-offset-background ring-dashed',
        active && streamingPatch && 'animate-pulse',
        className,
      )}
    >
      {children}
    </div>
  );
}
