import { Button } from '@/components/ui/button';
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
    <div className="flex items-center gap-2 px-3 py-2 border-t bg-muted/20 shrink-0">
      <Button
        variant="outline"
        size="sm"
        onClick={onReset}
        disabled={isBusy || disabled}
        className="gap-1.5 text-xs"
      >
        <RotateCcw className="h-3 w-3" />
        Reset
      </Button>

      <div className="flex-1" />

      {onRun && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRun}
          disabled={isBusy || disabled}
          className="gap-1.5 text-xs"
        >
          {isRunning ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Play className="h-3 w-3" />
          )}
          {isRunning ? 'Running...' : 'Run'}
        </Button>
      )}

      {onSubmit && (
        <Button
          size="sm"
          onClick={onSubmit}
          disabled={isBusy || disabled}
          className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700"
        >
          {isSubmitting ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Send className="h-3 w-3" />
          )}
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </Button>
      )}
    </div>
  );
}
