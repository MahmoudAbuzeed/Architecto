import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Play, Send, RotateCcw, Loader2 } from 'lucide-react';

interface CodeToolbarProps {
  onRun: (() => void) | undefined;
  onSubmit: (() => void) | undefined;
  onReset: () => void;
  isRunning: boolean;
  isSubmitting: boolean;
  disabled?: boolean;
}

export function CodeToolbar({
  onRun,
  onSubmit,
  onReset,
  isRunning,
  isSubmitting,
  disabled,
}: CodeToolbarProps) {
  const isBusy = isRunning || isSubmitting;

  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-border/40 bg-background/60 px-3 py-2 backdrop-blur">
      <Button
        variant="ghost"
        size="sm"
        onClick={onReset}
        disabled={isBusy || disabled}
        className="h-7 gap-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="h-3 w-3" />
        Reset
      </Button>

      <div className="flex-1" />

      <div className="hidden items-center gap-2 pr-2 text-[10px] text-muted-foreground/70 sm:flex">
        <kbd className="rounded border border-border/60 bg-muted/60 px-1.5 py-0.5 font-mono text-[9px]">
          ⌘
        </kbd>
        <kbd className="rounded border border-border/60 bg-muted/60 px-1.5 py-0.5 font-mono text-[9px]">
          ↵
        </kbd>
        <span>to submit</span>
      </div>

      {onRun && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRun}
          disabled={isBusy || disabled}
          className={cn(
            'h-7 gap-1.5 text-xs font-medium',
            'border-border/60 bg-background hover:bg-muted/70',
          )}
        >
          {isRunning ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Play className="h-3 w-3" />
          )}
          {isRunning ? 'Running' : 'Run'}
        </Button>
      )}

      {onSubmit && (
        <Button
          size="sm"
          onClick={onSubmit}
          disabled={isBusy || disabled}
          className={cn(
            'h-7 gap-1.5 text-xs font-semibold text-white',
            'bg-emerald-600 hover:bg-emerald-600/90',
            'shadow-sm shadow-emerald-600/30',
          )}
        >
          {isSubmitting ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Send className="h-3 w-3" />
          )}
          {isSubmitting ? 'Submitting' : 'Submit'}
        </Button>
      )}
    </div>
  );
}
