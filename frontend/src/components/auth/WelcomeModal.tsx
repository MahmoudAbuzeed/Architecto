import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  pickWelcome,
  pickFact,
  categoryForFact,
  formatWelcomeText,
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
import { ArrowRight, Lightbulb, Sparkles, Square, Volume2 } from 'lucide-react';

/**
 * A playful "welcome back / welcome aboard" card shown after every login and
 * signup. It leads with a funny, name-personalized greeting (a big animated
 * emoji + a witty one-liner that rotates each time) and tucks a rotating
 * system-design "did you know?" fact underneath, with a CTA that dives into the
 * Learn topics the fact riffs on. Recently-shown ids are avoided (persisted in
 * localStorage) so both the greeting and the fact stay fresh. `welcomeKind` in
 * the auth store gates whether it shows.
 */
export function WelcomeModal() {
  const navigate = useNavigate();
  const welcomeKind = useAuthStore((s) => s.welcomeKind);
  const dismissWelcome = useAuthStore((s) => s.dismissWelcome);
  const user = useAuthStore((s) => s.user);
  const firstName = user?.name?.trim().split(/\s+/)[0] || null;

  const reduce = useReducedMotion();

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

  // Staggered cascade so the card assembles itself with a little bounce. Each
  // direct child of the container inherits these via framer-motion's context.
  const container = {
    hidden: {},
    show: {
      transition: { staggerChildren: 0.09, delayChildren: 0.04 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, stiffness: 320, damping: 22 },
    },
  };

  return (
    <Dialog
      open={!!welcomeKind}
      onOpenChange={(open) => {
        if (!open) dismissWelcome();
      }}
    >
      <DialogContent className="overflow-hidden sm:max-w-md">
        {/* Soft celebratory wash at the top — atmosphere, not a new palette. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-px h-28 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent"
        />

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative flex flex-col gap-5"
        >
          {/* ── Hero: animated emoji + funny, name-personalized greeting ── */}
          <motion.div variants={item} className="flex flex-col items-center gap-3 pt-1 text-center">
            <div className="relative">
              {/* glow + pulsing ring behind the emoji badge */}
              <span
                aria-hidden
                className="absolute inset-0 -z-10 rounded-full bg-primary/20 blur-xl"
              />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-primary/20 bg-primary/10">
                {!reduce && (
                  <span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-primary/10 animate-[pulse-ring_2.6s_ease-out_infinite]"
                  />
                )}
                <motion.span
                  aria-hidden
                  className="relative text-4xl"
                  animate={reduce ? undefined : { y: [0, -5, 0], rotate: [0, -7, 7, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {message.emoji}
                </motion.span>
              </div>

              {/* twinkling sparkles tucked at the corners of the badge */}
              {!reduce && (
                <>
                  <motion.span
                    aria-hidden
                    className="absolute -right-1.5 -top-1.5 text-primary"
                    animate={{ scale: [0.7, 1.15, 0.7], opacity: [0.3, 1, 0.3], rotate: [0, 90, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Sparkles className="h-4 w-4" />
                  </motion.span>
                  <motion.span
                    aria-hidden
                    className="absolute -bottom-1 -left-2 text-primary/70"
                    animate={{ scale: [1, 0.6, 1], opacity: [0.6, 0.15, 0.6] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
                  >
                    <Sparkles className="h-3 w-3" />
                  </motion.span>
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <DialogTitle className="text-xl sm:text-2xl">
                {formatWelcomeText(message.title, firstName)}
              </DialogTitle>
              <DialogDescription className="text-pretty text-sm leading-relaxed">
                {formatWelcomeText(message.line, firstName)}
              </DialogDescription>
            </div>
          </motion.div>

          {/* ── "Did you know?" fun fact, with the premium-voice teaser ── */}
          {fact && (
            <motion.div
              variants={item}
              className="rounded-xl border border-border bg-muted/40 p-3.5"
            >
              <div className="flex gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Lightbulb className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary/80">
                    Did you know?
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90">{fact.text}</p>
                </div>
              </div>

              {showListen && (
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Premium voice
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5"
                    onClick={() => (isSpeaking ? stop() : play(fact.id))}
                  >
                    {isSpeaking ? (
                      <>
                        {reduce ? <Square className="h-3.5 w-3.5" /> : <SoundBars />}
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
            </motion.div>
          )}

          {/* ── Actions ── */}
          <motion.div variants={item}>
            <DialogFooter className="gap-2 sm:justify-center">
              <Button
                variant="ghost"
                className="w-full sm:w-auto"
                onClick={dismissWelcome}
              >
                Maybe later
              </Button>
              <Button className="group w-full gap-1.5 sm:w-auto" onClick={diveIn}>
                {message.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </DialogFooter>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}

/** A tiny three-bar equalizer that dances while the fun fact is being voiced. */
function SoundBars() {
  return (
    <span className="flex h-3.5 items-end gap-0.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-0.5 rounded-full bg-current"
          animate={{ height: ['30%', '100%', '30%'] }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.15,
          }}
        />
      ))}
    </span>
  );
}
