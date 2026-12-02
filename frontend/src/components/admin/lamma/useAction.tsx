import { useCallback, useRef, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface ActionOptions {
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  destructive?: boolean;
  /** Ask for a reason the server records (and, for a decline, shows the author). */
  reason?: 'optional' | 'required';
  reasonLabel?: string;
  defaultReason?: string;
  maxLength?: number;
  /** The admin must type this word before the button works. */
  typeToConfirm?: string;
  /** Runs on confirm; the dialog stays open (and the error is toasted) if it throws. */
  run?: (reason: string | undefined) => Promise<unknown>;
}

interface State extends ActionOptions {
  open: boolean;
}

/**
 * A confirm dialog for admin actions on Lamma: optional reason, optional
 * typed confirmation, and a busy state while the call runs.
 */
export function useAction() {
  const [state, setState] = useState<State>({ open: false, title: '' });
  const [reason, setReason] = useState('');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const ask = useCallback((opts: ActionOptions) => {
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setReason(opts.defaultReason ?? '');
      setTyped('');
      setBusy(false);
      setState({ ...opts, open: true });
    });
  }, []);

  const close = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setState((s) => ({ ...s, open: false }));
  }, []);

  const trimmed = reason.trim();
  const ready =
    !busy &&
    (state.reason !== 'required' || trimmed.length > 0) &&
    (!state.typeToConfirm || typed.trim() === state.typeToConfirm);

  const confirm = async () => {
    if (!ready) return;
    if (!state.run) return close(true);
    setBusy(true);
    try {
      await state.run(trimmed || undefined);
      close(true);
    } catch {
      setBusy(false);
    }
  };

  const dialog = (
    <Dialog open={state.open} onOpenChange={(o) => !o && !busy && close(false)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {state.destructive && <AlertTriangle className="h-4 w-4 text-destructive" />}
            {state.title}
          </DialogTitle>
          {state.description && (
            <DialogDescription asChild>
              <div>{state.description}</div>
            </DialogDescription>
          )}
        </DialogHeader>
        {state.reason && (
          <div className="space-y-1.5">
            <Label htmlFor="lamma-action-reason">
              {state.reasonLabel ?? 'Reason'}
              {state.reason === 'optional' && (
                <span className="text-muted-foreground font-normal"> (optional)</span>
              )}
            </Label>
            <Textarea
              id="lamma-action-reason"
              dir="auto"
              value={reason}
              maxLength={state.maxLength ?? 300}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              autoFocus
            />
          </div>
        )}
        {state.typeToConfirm && (
          <div className="space-y-1.5">
            <Label htmlFor="lamma-action-typed">
              Type <span className="font-mono">{state.typeToConfirm}</span> to confirm
            </Label>
            <Input
              id="lamma-action-typed"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
            />
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={state.destructive ? 'destructive' : 'default'}
            onClick={confirm}
            disabled={!ready}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {state.confirmLabel ?? 'Confirm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { ask, dialog };
}
