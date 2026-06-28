import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  categoryForFact,
  type WelcomeMessage,
  type WelcomeFact,
} from '@/lib/welcome-messages';
import {
  readWelcomeLastId,
  writeWelcomeLastId,
  readFactRecentIds,
  pushFactShown,
  canShowWelcomeToday,
  recordWelcomeShown,
} from '@/lib/welcome-storage';
import { useWelcomeVoice } from '@/hooks/useWelcomeVoice';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { Lightbulb, Sparkles, Square, Volume2 } from 'lucide-react';

/**
 * A small "did you know?" card shown after every login and signup. A funny
 * system-design fact rotates each time (recently-shown ids avoided, persisted in
 * localStorage) so it stays fresh, with a CTA that dives into the Learn topics
 * the fact riffs on. The greeting copy is intentionally omitted — just the fact.
 * `welcomeKind` in the auth store gates whether it shows.
 */
export function WelcomeModal() {
  const navigate = useNavigate();
  const welcomeKind = useAuthStore((s) => s.welcomeKind);
  const dismissWelcome = useAuthStore((s) => s.dismissWelcome);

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
      setFact(pickFact(readFactRecentIds()));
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
    if (fact) pushFactShown(fact.id);
    recordWelcomeShown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [welcomeKind, message]);

  // Stop any playback when the greeting is dismissed.
  useEffect(() => {
    if (!welcomeKind) stop();
  }, [welcomeKind, stop]);

  if (!message) return null;

  // The CTA dives into the Learn topics related to the fun fact we just showed
  // ("learn the thing the joke is about"). Facts without a clean category match
  // fall back to the Learn hub. Always dismiss so the modal closes behind them.
  const diveIn = () => {
    const category = fact ? categoryForFact(fact.id) : undefined;
    navigate(category ? `/learn?category=${category}` : '/learn');
    dismissWelcome();
  };

  return (
    <Dialog
      open={!!welcomeKind}
      onOpenChange={(open) => {
        if (!open) dismissWelcome();
      }}
    >
      <DialogContent className="sm:max-w-md">
        {/* Greeting copy intentionally omitted — the fact card is the content.
            Radix still needs a labelled title/description for a11y, so keep them
            screen-reader only. */}
        <DialogHeader className="sr-only">
          <DialogTitle>Did you know?</DialogTitle>
          <DialogDescription>A quick system-design fact.</DialogDescription>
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

        <DialogFooter className="gap-2 sm:justify-center">
          <Button
            variant="ghost"
            className="w-full sm:w-auto"
            onClick={dismissWelcome}
          >
            Maybe later
          </Button>
          <Button className="w-full sm:w-auto" onClick={diveIn}>
            {message.cta}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
