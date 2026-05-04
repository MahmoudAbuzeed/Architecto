import { useCallback, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';

export type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
};

type State = ConfirmOptions & { open: boolean };

export function useConfirm() {
  const [state, setState] = useState<State>({ open: false, title: '' });
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setState({ ...opts, open: true });
    });
  }, []);

  const close = useCallback((value: boolean) => {
    resolverRef.current?.(value);
    resolverRef.current = null;
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const isDestructive = state.variant === 'destructive';

  const dialog = (
    <Dialog open={state.open} onOpenChange={(o) => !o && close(false)}>
      <DialogContent className="screening-revamp sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isDestructive && (
              <AlertTriangle
                className="h-4 w-4"
                style={{ color: 'var(--atelier-rust)' }}
              />
            )}
            {state.title}
          </DialogTitle>
          {state.description && (
            <DialogDescription>{state.description}</DialogDescription>
          )}
        </DialogHeader>
        <DialogFooter>
          <button
            type="button"
            onClick={() => close(false)}
            className="atelier-btn-ghost px-3 py-1.5 rounded-sm text-[12px]"
          >
            {state.cancelLabel ?? 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => close(true)}
            className="px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5 font-medium text-white"
            style={{
              background: isDestructive
                ? 'var(--atelier-rust)'
                : 'var(--atelier-ochre)',
            }}
          >
            {state.confirmLabel ?? 'Confirm'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { confirm, dialog };
}
