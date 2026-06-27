import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useProNudge } from '@/hooks/useProNudge';
import type { ProNudge } from '@/lib/pro-nudges';

const APPEAR_DELAY_MS = 25_000; // let the user settle in before nudging
const AUTO_HIDE_MS = 12_000; // soft-dismiss if ignored

/**
 * A gentle, funny, app-wide upsell. Mounted once in Layout so it can surface on
 * any route. Pops a single rotating Pro-feature one-liner into the bottom-right
 * corner for free users, then stays quiet (see useProNudge for the caps).
 * Reuses FreeTierBanner styling tokens — no new design system.
 */
export function ProTipWidget() {
  const navigate = useNavigate();
  const paymentsEnabled = useFeatureFlagStore((s) => s.isEnabled('subscription'));
  const reduceMotion = useReducedMotion();
  const { shouldShow, pickNudge, markShown, dismiss, snooze } = useProNudge();

  const [nudge, setNudge] = useState<ProNudge | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Schedule the one appearance for this session.
  useEffect(() => {
    if (!shouldShow()) return;
    const appearTimer = setTimeout(() => {
      if (!shouldShow()) return;
      const picked = pickNudge();
      markShown(picked.id);
      setNudge(picked);
    }, APPEAR_DELAY_MS);
    return () => clearTimeout(appearTimer);
    // shouldShow/pickNudge/markShown are stable callbacks; run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-hide (soft dismiss) once visible.
  useEffect(() => {
    if (!nudge) return;
    hideTimer.current = setTimeout(() => setNudge(null), AUTO_HIDE_MS);
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [nudge]);

  const handleDismiss = () => {
    dismiss();
    setNudge(null);
  };

  const handleSeePro = () => {
    snooze();
    setNudge(null);
    navigate('/pricing');
  };

  return (
    <AnimatePresence>
      {nudge && (
        <motion.div
          key={nudge.id}
          role="status"
          aria-live="polite"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.9 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          whileHover={reduceMotion ? undefined : { scale: 1.02 }}
          className="fixed bottom-6 right-6 z-50 w-[20rem] max-w-[calc(100vw-3rem)] rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-lg backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss"
            className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-start gap-3 pr-4">
            <motion.span
              className="text-2xl leading-none"
              aria-hidden="true"
              animate={reduceMotion ? undefined : { rotate: [0, -8, 8, -5, 0] }}
              transition={
                reduceMotion
                  ? undefined
                  : { duration: 1.4, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }
              }
            >
              {nudge.emoji}
            </motion.span>
            <div className="space-y-2">
              <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                Pro tip
              </Badge>
              <p className="text-sm text-foreground">{nudge.line}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
            {paymentsEnabled ? (
              <>
                <Button variant="ghost" size="sm" onClick={handleDismiss}>
                  Maybe later
                </Button>
                <Button size="sm" onClick={handleSeePro}>
                  See Pro
                </Button>
              </>
            ) : (
              <Button variant="outline" size="sm" onClick={handleDismiss}>
                Got it
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
