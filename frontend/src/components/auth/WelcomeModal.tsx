import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  pickWelcome,
  pickFact,
  formatWelcomeText,
  type WelcomeMessage,
  type WelcomeFact,
} from '@/lib/welcome-messages';
import {
  readWelcomeLastId,
  writeWelcomeLastId,
  readFactLastId,
  writeFactLastId,
  canShowWelcomeToday,
  recordWelcomeShown,
} from '@/lib/welcome-storage';
import { useWelcomeVoice } from '@/hooks/useWelcomeVoice';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { Lightbulb, Sparkles, Square, Volume2 } from 'lucide-react';

/**
 * A short, funny greeting shown after every login and signup. Two flavors
 * (login = "welcome back", signup = "welcome aboard") chosen by `welcomeKind`
 * in the auth store. The line rotates each time (never the same twice in a row,
 * persisted per-kind in localStorage) so it stays fresh. Structure mirrors
 * DesignValueRevealModal.tsx; copy tone matches lib/pro-nudges.ts.
 */
export function WelcomeModal() {
  const welcomeKind = useAuthStore((s) => s.welcomeKind);
  const dismissWelcome = useAuthStore((s) => s.dismissWelcome);
  const user = useAuthStore((s) => s.user);

  const [message, setMessage] = useState<WelcomeMessage | null>(null);
  const [fact, setFact] = useState<WelcomeFact | null>(null);
  const [pickedForKind, setPickedForKind] = useState<typeof welcomeKind>(null);

  // Premium-voice playback for the fun fact — open to all users as a taste of
  // the paid voice feature. Hidden entirely when the voice feature is off, or
  // after a playback failure (e.g. server voice unavailable).
  const voiceEnabled = useFeatureFlagStore((s) => s.isEnabled('voice_listen'));
  const { isSpeaking, failed, play, stop } = useWelcomeVoice();
  const showListen = voiceEnabled && !failed;

  // Pick a fresh greeting + fun fact the moment a new welcome opens, using the
  // documented "adjust state while rendering" pattern (https://react.dev/reference/react/useState#storing-information-from-previous-renders).
  // Tracking the kind we last picked for keeps the choices stable across
  // re-renders; the last values are retained while closing so it can animate out.
  if (welcomeKind !== pickedForKind) {
    setPickedForKind(welcomeKind);
    if (welcomeKind && canShowWelcomeToday()) {
      setMessage(pickWelcome(welcomeKind, readWelcomeLastId(welcomeKind)));
      setFact(pickFact(readFactLastId()));
    } else if (welcomeKind) {
      // Over today's cap — suppress this appearance (keep last values untouched).
      setMessage(null);
    }
  }

  // Persist the shown ids (so the next appearance rotates away) and count this
  // show toward today's cap. Runs once per opened greeting.
  useEffect(() => {
    if (!welcomeKind || !message) return;
    writeWelcomeLastId(welcomeKind, message.id);
    if (fact) writeFactLastId(fact.id);
    recordWelcomeShown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [welcomeKind, message]);

  // Stop any playback when the greeting is dismissed.
  useEffect(() => {
    if (!welcomeKind) stop();
  }, [welcomeKind, stop]);

  if (!message) return null;

  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <Dialog
      open={!!welcomeKind}
      onOpenChange={(open) => {
        if (!open) dismissWelcome();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-2xl">
            <span aria-hidden>{message.emoji}</span>
          </div>
          <DialogTitle className="text-center">
            {formatWelcomeText(message.title, firstName)}
          </DialogTitle>
          <DialogDescription className="text-center">
            {formatWelcomeText(message.line, firstName)}
          </DialogDescription>
        </DialogHeader>

        {fact && (
          <div className="rounded-lg border border-border bg-muted/50 p-3">
            <div className="flex gap-2.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-xs font-medium text-foreground">Did you know?</p>
                <p className="text-xs text-muted-foreground">{fact.text}</p>
              </div>
            </div>
            {showListen && (
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-primary" />
                  Premium voice
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1.5 px-2 text-xs"
                  onClick={() => (isSpeaking ? stop() : play(fact.id))}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="h-3.5 w-3.5" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      Listen
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="sm:justify-center">
          <Button className="w-full sm:w-auto" onClick={dismissWelcome}>
            {message.cta}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
