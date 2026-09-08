import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, Loader2, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toSpeechLocale, isVoiceEnabledForLang } from '@/lib/languages';
import { exportWalkthroughJson } from '@/lib/walkthrough-diagram';
import { useWalkthroughStore } from '@/store/walkthrough.store';
import { useChatStore } from '@/store/chat.store';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { useWalkthroughStream } from '@/hooks/useWalkthroughStream';
import { useWalkthroughTts } from '@/hooks/useWalkthroughTts';
import { NarrationPanel } from '@/components/walkthrough/NarrationPanel';
import { TransportBar } from '@/components/walkthrough/TransportBar';
import { WalkthroughCanvas } from '@/components/walkthrough/WalkthroughCanvas';
import { CheckpointOverlay } from '@/components/walkthrough/CheckpointOverlay';
import { AskPanel } from '@/components/walkthrough/AskPanel';
import { GradientText } from '@/components/animations/GradientText';
import { ShinyText } from '@/components/animations/ShinyText';
import { GradientMesh } from '@/components/animations/GradientMesh';

export function WalkthroughPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const status = useWalkthroughStore((s) => s.status);
  const steps = useWalkthroughStore((s) => s.steps);
  const currentStepIndex = useWalkthroughStore((s) => s.currentStepIndex);
  const title = useWalkthroughStore((s) => s.title);
  const language = useWalkthroughStore((s) => s.language);
  const topicSlug = useWalkthroughStore((s) => s.topicSlug);
  const audience = useWalkthroughStore((s) => s.audience);
  const errorMessage = useWalkthroughStore((s) => s.errorMessage);
  const isGenerationDone = useWalkthroughStore((s) => s.isGenerationDone);
  const checkpointFeedback = useWalkthroughStore((s) => s.checkpointFeedback);
  const initialize = useWalkthroughStore((s) => s.initialize);
  const play = useWalkthroughStore((s) => s.play);
  const pause = useWalkthroughStore((s) => s.pause);
  const next = useWalkthroughStore((s) => s.next);
  const prev = useWalkthroughStore((s) => s.prev);
  const replayCurrent = useWalkthroughStore((s) => s.replayCurrent);
  const onNarrationEnd = useWalkthroughStore((s) => s.onNarrationEnd);
  const submitCheckpoint = useWalkthroughStore((s) => s.submitCheckpoint);
  const acknowledgeCheckpoint = useWalkthroughStore((s) => s.acknowledgeCheckpoint);
  const openAsk = useWalkthroughStore((s) => s.openAsk);
  const isAskOpen = useWalkthroughStore((s) => s.ask.isOpen);
  const reset = useWalkthroughStore((s) => s.reset);

  const [isMuted, setIsMuted] = useState(false);
  const [gender, setGender] = useState<'male' | 'female'>('female');

  // Normalize the store's app-level language code (e.g. `ar-eg`, `ar`) to the
  // BCP-47 locale Azure expects (`ar-EG`, `ar-SA`). Without this, `ar` falls
  // through to the MSA default instead of the native dialect voice. The raw
  // `language` is kept for the display label and export/ask payloads below.
  const speechLang = toSpeechLocale(language);

  // Paid TTS narration (Google Cloud, metered) is a paid-tier perk. Free users
  // read the narration text instead; effectiveMuted reuses the existing muted
  // path (timed, audio-free step advance) so the walkthrough still flows.
  const isFreeUser = useIsFreeUser();
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  // Spoken narration only ships for allowlisted languages (Arabic excluded for
  // now). Disabled languages reuse the muted path: text + timed step advance.
  const voiceLangEnabled = isVoiceEnabledForLang(language);
  const effectiveMuted = isMuted || isFreeUser || !voiceLangEnabled;

  const currentStep = steps[currentStepIndex] ?? null;
  const isPlaying = status === 'playing';
  const isCheckpointActive = status === 'checkpoint';

  const handleQueueEmpty = useCallback(() => {
    onNarrationEnd();
  }, [onNarrationEnd]);

  const { speak, pause: pauseTts, resume: resumeTts, stop, isSpeaking, getProgress } = useWalkthroughTts({
    lang: speechLang,
    gender,
    onEnd: handleQueueEmpty,
  });

  // Key identifying the narration currently loaded into the TTS hook's audio
  // element. When play is pressed and this still matches the current step +
  // voice, we resume from the paused position instead of re-synthesizing.
  const lastSpokenKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    initialize(sessionId);
    return () => {
      stop();
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  useWalkthroughStream(sessionId ?? null);

  useEffect(() => {
    if (!currentStep) return;
    const currentKey = `${currentStep.stepIndex}|${gender}|${speechLang}`;

    if (effectiveMuted) {
      // Mute drops audio entirely — invalidate any cached playback so unmuting
      // on the same step re-synthesizes cleanly.
      stop();
      lastSpokenKeyRef.current = null;
      if (isPlaying) {
        // No audio on this path (muted / free tier / voice-disabled language) —
        // the narration text IS the lesson, so hold each step long enough to
        // actually read it (~200 wpm) instead of a flat 6s that clips long steps.
        const words = currentStep.narration.trim().split(/\s+/).filter(Boolean).length;
        const readMs = Math.min(45000, Math.max(7000, Math.round(words * 300)));
        const timer = setTimeout(() => handleQueueEmpty(), readMs);
        return () => clearTimeout(timer);
      }
      return;
    }

    if (!isPlaying) {
      pauseTts();
      return;
    }

    // Same step + same voice as what's loaded: resume from the paused position.
    if (lastSpokenKeyRef.current === currentKey && resumeTts()) {
      return;
    }

    speak(currentStep.narration);
    lastSpokenKeyRef.current = currentKey;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep?.stepIndex, isPlaying, effectiveMuted, gender, speechLang]);

  // Safety nets: if checkpoint or ask flips on without the main effect having
  // run yet (race on a single commit), make sure we pause rather than fully
  // stopping so resume still works.
  useEffect(() => {
    if (isCheckpointActive) pauseTts();
  }, [isCheckpointActive, pauseTts]);

  useEffect(() => {
    if (isAskOpen) pauseTts();
  }, [isAskOpen, pauseTts]);

  useEffect(() => {
    if (
      isGenerationDone &&
      status === 'paused' &&
      currentStepIndex >= steps.length - 1 &&
      steps.length > 0
    ) {
      useWalkthroughStore.setState({ status: 'completed' });
    }
  }, [isGenerationDone, status, currentStepIndex, steps.length]);

  // The completion overlay can be closed to stay on the page and review the
  // steps. Remember WHICH step it was closed on: replaying the final step after
  // closing it stays quiet, while going back and reaching the end again shows
  // it again. (A derived flag instead of a reset-in-effect keeps this free of
  // setState-in-effect.)
  const [completionDismissedAt, setCompletionDismissedAt] = useState<number | null>(null);
  const showCompletion = status === 'completed' && completionDismissedAt !== currentStepIndex;
  const dismissCompletion = () => setCompletionDismissedAt(currentStepIndex);

  useEffect(() => {
    if (!showCompletion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCompletionDismissedAt(currentStepIndex);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCompletion, currentStepIndex]);

  const canPrev = currentStepIndex > 0;
  const canNext = currentStepIndex < steps.length - 1 || !isGenerationDone;

  const statusLabel = useMemo(() => {
    switch (status) {
      case 'loading':
        return 'Loading';
      case 'streaming':
        return 'Generating';
      case 'playing':
        return 'Playing';
      case 'paused':
        return 'Paused';
      case 'checkpoint':
        return 'Checkpoint';
      case 'completed':
        return 'Complete';
      case 'error':
        return 'Error';
      default:
        return '';
    }
  }, [status]);

  const progressPct = useMemo(() => {
    if (steps.length === 0) return 0;
    return ((currentStepIndex + 1) / steps.length) * 100;
  }, [currentStepIndex, steps.length]);

  if (status === 'error') {
    return (
      <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-destructive/30 bg-destructive/5 text-destructive">
            !
          </div>
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          <Button onClick={() => navigate('/learn')}>Back to Learn</Button>
        </div>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          <ShinyText>Preparing your walkthrough…</ShinyText>
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-background">
      {/* Ambient atmosphere */}
      <GradientMesh />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage:
            'radial-gradient(ellipse 70% 60% at 50% 50%, black 30%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 60% at 50% 50%, black 30%, transparent 80%)',
        }}
      />

      {/* Header — slim, informational */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-20 flex items-center justify-between gap-4 border-b border-border/40 bg-background/40 px-4 py-3 backdrop-blur-sm md:px-6"
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/learn')}
          className="h-8 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="text-xs">Back</span>
        </Button>

        <div className="flex min-w-0 flex-1 flex-col items-center">
          <div className="max-w-full truncate text-sm font-semibold tracking-tight md:text-[15px]">
            {title || 'AI Walkthrough'}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <span className="tabular-nums">
              {steps.length > 0
                ? `${String(currentStepIndex + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`
                : '— / —'}
            </span>
            <span aria-hidden>·</span>
            <span className={status === 'playing' ? 'text-primary' : ''}>
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-border/60 bg-background/60 px-2 py-0.5 font-mono text-[10px] tracking-wider text-muted-foreground md:inline">
            {language}
          </span>
          {status === 'completed' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                exportWalkthroughJson({
                  title,
                  topicSlug: topicSlug || 'walkthrough',
                  audience: audience || 'learn',
                  language,
                  steps,
                })
              }
              className="h-8 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden text-xs md:inline">Export</span>
            </Button>
          )}
        </div>

        {/* Progress line under header */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-border/30">
          <motion.div
            className="h-full bg-gradient-to-r from-primary/60 via-primary to-primary/60"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </motion.header>

      {/* Free-tier notice — walkthroughs run on the lighter model with no voice
          for free users; the full-power model + narration are a Pro perk. */}
      {isFreeUser && (
        <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 border-b border-primary/20 bg-primary/5 px-4 py-1.5 text-center">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="text-[11px] text-muted-foreground md:text-xs">
            You're watching the{' '}
            <span className="font-medium text-foreground">free</span> walkthrough
            — lighter AI, no voice.
          </span>
          <button
            type="button"
            onClick={() => setShowUpgradeToPro(true, 'walkthrough')}
            className="text-[11px] font-medium text-primary underline-offset-2 hover:underline md:text-xs"
          >
            Upgrade to Pro for the full-power version + voice →
          </button>
        </div>
      )}

      {/* Canvas hero area — fills all remaining space. Nothing floats over it. */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <WalkthroughCanvas />
        </motion.div>
      </div>

      {/* Narration row — docked below the canvas */}
      <div className="relative z-20 flex shrink-0 justify-center px-4 pt-2">
        <NarrationPanel
          step={currentStep}
          stepNumber={steps.length === 0 ? 0 : currentStepIndex + 1}
          totalSteps={steps.length}
          isSpeaking={isSpeaking && !effectiveMuted}
          getProgress={effectiveMuted ? undefined : getProgress}
          isWaitingForMore={
            !isGenerationDone &&
            currentStep !== null &&
            currentStepIndex >= steps.length - 1 &&
            status !== 'playing'
          }
          onAsk={openAsk}
        />
      </div>

      {/* Transport pill — its own row below narration */}
      <div className="relative z-20 flex shrink-0 justify-center pb-3 pt-2">
        <TransportBar
          isPlaying={isPlaying}
          canPrev={canPrev}
          canNext={canNext}
          isMuted={effectiveMuted}
          gender={gender}
          onPlayPause={() => (isPlaying ? pause() : play())}
          onPrev={prev}
          onNext={next}
          onReplay={replayCurrent}
          onToggleMute={() => {
            // Free tier: narration audio is locked — the mute control becomes
            // an upgrade prompt instead of toggling.
            if (isFreeUser) {
              setShowUpgradeToPro(true, 'walkthrough');
              return;
            }
            setIsMuted((m) => !m);
          }}
          onToggleGender={() => setGender((g) => (g === 'male' ? 'female' : 'male'))}
        />
      </div>

      {/* Completion overlay — shown above everything else. Dismissable (X, "Review
          steps", Escape, backdrop click) so the learner can stay and re-read the
          steps; "Back" and "Export" remain in the header once it is closed. */}
      <AnimatePresence>
        {showCompletion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismissCompletion}
            className="absolute inset-0 z-30 flex items-center justify-center bg-background/70 p-6 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="walkthrough-complete-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="relative flex max-w-md flex-col items-center gap-4 rounded-2xl border border-primary/30 bg-card p-8 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={dismissCompletion}
                aria-label="Close and stay on this page"
                title="Close"
                className="absolute right-3 top-3 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
                ✓
              </div>
              <h2 id="walkthrough-complete-title" className="text-2xl font-semibold tracking-tight">
                <GradientText>Walkthrough complete</GradientText>
              </h2>
              <p className="text-sm text-muted-foreground">
                You finished {steps.length} steps. Try another topic to keep learning.
              </p>
              {isFreeUser && (
                <div className="w-full rounded-lg border border-primary/30 bg-primary/5 p-3 text-left">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      That was the free walkthrough.
                    </span>{' '}
                    Pro unlocks the full-power model — richer, more accurate steps
                    and diagrams — plus spoken voice narration.
                  </p>
                  <Button
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => setShowUpgradeToPro(true, 'walkthrough')}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Upgrade to Pro
                  </Button>
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={dismissCompletion}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Review steps
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    exportWalkthroughJson({
                      title,
                      topicSlug: topicSlug || 'walkthrough',
                      audience: audience || 'learn',
                      language,
                      steps,
                    })
                  }
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" /> Export JSON
                </Button>
                <Button size="sm" onClick={() => navigate('/learn')}>
                  Back to Learn
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCheckpointActive && currentStep?.checkpoint && (
          <CheckpointOverlay
            checkpoint={currentStep.checkpoint}
            feedback={checkpointFeedback}
            onSubmit={submitCheckpoint}
            onContinue={acknowledgeCheckpoint}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{isAskOpen && <AskPanel />}</AnimatePresence>
    </div>
  );
}
