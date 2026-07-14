import { Clock, Sparkles, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { GradientText } from '@/components/animations/GradientText';
import { GradientMesh } from '@/components/animations/GradientMesh';

export type FreeSessionKind = 'lesson' | 'walkthrough';

interface FreeSessionConfirmModalProps {
  open: boolean;
  kind: FreeSessionKind;
  /** Free sessions of this kind left today (only shown when >= 1). */
  remaining: number;
  /** Total daily allowance for this kind (env-configurable; usually 1). */
  limit: number;
  /** True while the session is being created after confirm. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Shown to free users BEFORE a lesson/walkthrough session is created (which is
 * the moment the daily quota is spent). Lets them back out so they don't waste
 * the day's free session by opening and immediately leaving.
 */
export function FreeSessionConfirmModal({
  open,
  kind,
  remaining,
  limit,
  busy,
  onConfirm,
  onCancel,
}: FreeSessionConfirmModalProps) {
  const noun = kind === 'walkthrough' ? 'walkthrough' : 'lesson';
  const isLast = remaining <= 1;
  // Phrase the daily allowance from the real limit (env-configurable), matching
  // the backend's singular/plural copy — "one lesson a day" vs "3 lessons a day".
  const allowance = limit === 1 ? `one ${noun}` : `${limit} ${noun}s`;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        // Ignore programmatic/close-while-busy events; only user dismissals cancel.
        if (!o && !busy) onCancel();
      }}
    >
      {/* NB: only `overflow-hidden` — the base AlertDialogContent is `fixed`
          (viewport-centered) and establishes the containing block for the
          absolutely-positioned GradientMesh. Adding `relative` here would make
          tailwind-merge drop `fixed` (same position group) and render the modal
          off-screen. */}
      <AlertDialogContent className="overflow-hidden">
        <GradientMesh className="opacity-50" />
        <div className="relative">
          <AlertDialogHeader>
            <div className="mx-auto mb-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 sm:mx-0">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <AlertDialogTitle>
              <GradientText className="text-lg font-semibold">
                {isLast ? `Your free ${noun} for today` : `Free ${noun}`}
              </GradientText>
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {isLast ? (
                <>
                  Free accounts get{' '}
                  <span className="font-medium text-foreground">{allowance} a day</span>. Starting
                  this one spends your last one for today — and if you leave, you'll need to come
                  back tomorrow. So grab a coffee and make it count. ☕
                </>
              ) : (
                <>
                  Heads up — starting this spends one of your{' '}
                  <span className="font-medium text-foreground">
                    {remaining} free {noun}s
                  </span>{' '}
                  for today. Once you leave a session, it's done.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel disabled={busy}>Maybe later</AlertDialogCancel>
            {/* Plain Button (not AlertDialogAction) so clicking doesn't auto-close
                the dialog — the parent keeps it open to show the busy spinner. */}
            <Button onClick={onConfirm} disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting…
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Let's go
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
