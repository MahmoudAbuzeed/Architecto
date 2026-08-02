import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Sparkles, X } from 'lucide-react';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { cn } from '@/lib/utils';

/**
 * App-wide, non-blocking notice for AI availability. Two levels:
 *
 *  - OUTAGE (everyone): the Anthropic provider is unavailable to us (out of
 *    credit / dead key / overloaded → circuit-breaker) OR an admin flipped the
 *    `ai_enabled` kill-switch. Honest "temporarily unavailable" copy; paid users
 *    additionally get the "not your plan, you weren't charged" reassurance.
 *
 *  - CONSERVE (free users only): an admin paused FREE live AI (`free_ai_live`
 *    off) to protect paying customers while the balance is low. Cached content
 *    still works; a soft "Pro is unaffected" upsell. Paid users never see this.
 *
 * Triggered reactively (chat.store.aiOutage, set when an AI call returns code
 * AI_UNAVAILABLE) or proactively (feature flags), so it appears even before a
 * user hits a failing request. Dismissible; re-shows if the state changes.
 */
export function AiStatusBanner() {
  const aiOutage = useChatStore((s) => s.aiOutage);
  const flags = useFeatureFlagStore((s) => s.flags);
  const flagsLoaded = useFeatureFlagStore((s) => s.loaded);
  const paymentsEnabled = useFeatureFlagStore((s) => s.isEnabled('subscription'));
  const isFree = useIsFreeUser();

  // Explicit `=== false` (not !isEnabled) so we never flash the banner before
  // flags load (the store fails closed while loading).
  const killSwitchOff = flagsLoaded && flags['ai_enabled'] === false;
  const freeAiPaused = flagsLoaded && flags['free_ai_live'] === false;

  const outage = aiOutage || killSwitchOff;
  const conserve = !outage && freeAiPaused && isFree;
  const signal = outage ? 'outage' : conserve ? 'conserve' : 'none';

  const [dismissedSignal, setDismissedSignal] = useState<string | null>(null);
  // Re-show if the situation changes (e.g. conserve → full outage).
  useEffect(() => {
    setDismissedSignal(null);
  }, [signal]);

  if (signal === 'none' || dismissedSignal === signal) return null;

  const isOutage = signal === 'outage';
  const Icon = isOutage ? AlertTriangle : Sparkles;

  const message = isOutage
    ? isFree
      ? 'AI features are taking a short break — we’re on it. Your work is saved. Please try again shortly.'
      : 'AI is temporarily unavailable — this is on our side, not your plan. You weren’t charged and this doesn’t affect your access. We’re restoring it now.'
    : 'Free AI is busy right now — your already-generated lessons still work. Pro members are unaffected.';

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'w-full border-b px-4 py-2.5 text-sm',
        isOutage
          ? 'border-destructive/40 bg-destructive/10 text-foreground'
          : 'border-primary/30 bg-primary/10 text-foreground',
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <Icon
          className={cn(
            'h-4 w-4 shrink-0',
            isOutage ? 'text-destructive' : 'text-primary',
          )}
        />
        <p className="min-w-0 flex-1 leading-snug">{message}</p>
        {conserve && paymentsEnabled && (
          <Link
            to="/pricing"
            className="shrink-0 whitespace-nowrap font-medium text-primary underline-offset-4 hover:underline"
          >
            See Pro plans
          </Link>
        )}
        <button
          type="button"
          onClick={() => setDismissedSignal(signal)}
          aria-label="Dismiss"
          className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
