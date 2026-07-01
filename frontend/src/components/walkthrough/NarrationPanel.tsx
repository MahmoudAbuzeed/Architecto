import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Pause, MessageCircleQuestion, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSpeechHighlight } from '@/hooks/useSpeechHighlight';
import type { WalkthroughStep } from '@/types/walkthrough';

interface NarrationPanelProps {
  step: WalkthroughStep | null;
  stepNumber: number;
  totalSteps: number;
  isSpeaking: boolean;
  isWaitingForMore: boolean;
  /** Live 0..1 audio progress. Drives the teleprompter follow-scroll while the
   * voice is speaking. null (free/muted readers) → the reader scrolls freely. */
  getProgress?: () => number | null;
  onAsk?: () => void;
}

export function NarrationPanel({
  step,
  stepNumber,
  totalSteps,
  isSpeaking,
  isWaitingForMore,
  getProgress,
  onAsk,
}: NarrationPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Once the reader scrolls by hand, we stop fighting them for the rest of the
  // current speaking segment.
  const userScrolledRef = useRef(false);
  const [fade, setFade] = useState({ top: false, bottom: false });

  const updateFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const overflow = el.scrollHeight - el.clientHeight;
    const top = el.scrollTop > 4;
    const bottom = overflow > 4 && el.scrollTop < overflow - 4;
    // Bail out when nothing changed so the teleprompter's per-frame scrolling
    // doesn't churn a re-render on every animation frame.
    setFade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, []);

  // New step → reset to the top and recompute the fade hints after layout.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
    userScrolledRef.current = false;
    const id = requestAnimationFrame(updateFades);
    return () => cancelAnimationFrame(id);
  }, [step?.stepIndex, updateFades]);

  useEffect(() => {
    window.addEventListener('resize', updateFades);
    return () => window.removeEventListener('resize', updateFades);
  }, [updateFades]);

  // Teleprompter: gently follow the audio so the line being read stays in view.
  // Skipped for reduced-motion, and yielded the moment the reader scrolls.
  useEffect(() => {
    if (!isSpeaking || !getProgress) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    // A fresh speaking segment reclaims the scroll from any earlier manual nudge.
    userScrolledRef.current = false;
    let raf = 0;
    const tick = () => {
      const el = scrollRef.current;
      const p = getProgress();
      if (el && p !== null && !userScrolledRef.current) {
        const overflow = el.scrollHeight - el.clientHeight;
        // The scrollTop write dispatches a scroll event → onScroll → updateFades,
        // so no explicit fade recompute is needed here.
        if (overflow > 0) el.scrollTop = p * overflow;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isSpeaking, getProgress, step?.stepIndex, updateFades]);

  const claimManualScroll = useCallback(() => {
    userScrolledRef.current = true;
  }, []);

  // Read-along highlight — the same CSS Custom Highlight API the Learn/Chat
  // voice mode uses: it tints the sentence being voiced and the word the audio
  // is estimated to be on. Active only while actually speaking (isSpeaking is
  // already false for free/muted readers), and it no-ops on browsers without
  // CSS.highlights.
  const readProgress = useCallback(() => getProgress?.() ?? 0, [getProgress]);
  useSpeechHighlight(scrollRef, isSpeaking ? step?.narration ?? null : null, readProgress);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.4, ease: 'easeOut' }}
      className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xl"
    >
      {/* Decorative top accent */}
      <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

      <div className="flex items-center justify-between gap-2 px-5 pt-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        <span className="tabular-nums">
          {totalSteps > 0
            ? `Step ${String(stepNumber).padStart(2, '0')} / ${String(totalSteps).padStart(2, '0')}`
            : '———'}
        </span>
        <span className="flex items-center gap-1.5">
          {isSpeaking ? (
            <>
              <motion.span className="flex items-end gap-0.5">
                <motion.span
                  className="h-2.5 w-0.5 rounded-full bg-primary"
                  animate={{ scaleY: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.span
                  className="h-2.5 w-0.5 rounded-full bg-primary"
                  animate={{ scaleY: [0.7, 1, 0.5, 0.9, 0.7] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.span
                  className="h-2.5 w-0.5 rounded-full bg-primary"
                  animate={{ scaleY: [0.5, 0.9, 0.6, 1, 0.5] }}
                  transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.span>
              <Volume2 className="h-3 w-3 text-primary" />
              <span className="text-primary">Speaking</span>
            </>
          ) : isWaitingForMore ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              <span>Generating</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" />
              <span>Paused</span>
            </>
          )}
        </span>
      </div>

      {/* Reading area — full narration, scrollable, with fade hints at the edges */}
      <div className="relative">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-7 bg-gradient-to-b from-card to-transparent transition-opacity duration-200 ${
            fade.top ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          ref={scrollRef}
          onScroll={updateFades}
          onWheel={claimManualScroll}
          onTouchMove={claimManualScroll}
          className="scrollbar-thin max-h-[22vh] overflow-y-auto px-5 pb-3 pt-2 md:max-h-[26vh]"
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={step?.stepIndex ?? 'empty'}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              onAnimationComplete={updateFades}
              className="font-serif text-[15px] leading-[1.7] tracking-[0.005em] text-foreground/95 md:text-[16px]"
            >
              {step?.narration || (
                <span className="text-muted-foreground">
                  Preparing your walkthrough…
                </span>
              )}
            </motion.p>
          </AnimatePresence>
        </div>
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-7 bg-gradient-to-t from-card to-transparent transition-opacity duration-200 ${
            fade.bottom ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {onAsk && step && (
        <div className="flex items-center justify-between border-t border-border/50 bg-muted/20 px-5 py-1.5">
          <span className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            Pause to explore
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onAsk}
            className="h-6 gap-1.5 rounded-full px-2.5 text-[11px]"
          >
            <MessageCircleQuestion className="h-3 w-3" />
            Ask the tutor
          </Button>
        </div>
      )}
    </motion.div>
  );
}
