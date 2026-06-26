import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { useFeatureFlagStore } from '@/store/feature-flags.store';

const COPY = {
  learn: {
    title: "You're on the free tutor",
    body: 'Learning is free. Pro unlocks the full-power tutor and the system design tool.',
  },
  design: {
    title: 'Designing is a Pro feature',
    body: 'Free includes one design to try it out. Upgrade to Pro to build unlimited systems.',
  },
} as const;

/**
 * Quiet, persistent upsell shown only to free users. The soft conversion lever
 * for the freemium model (there's no hard credit wall on the free tier).
 * Renders nothing for subscribers. Matches the existing banner styling on the
 * Learn page — no new design system.
 */
export function FreeTierBanner({ context }: { context: keyof typeof COPY }) {
  const isFreeUser = useIsFreeUser();
  const paymentsEnabled = useFeatureFlagStore((s) => s.isEnabled('subscription'));
  if (!isFreeUser) return null;

  const copy = COPY[context];
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="text-sm">
          <p className="font-medium text-foreground">{copy.title}</p>
          <p className="text-muted-foreground">{copy.body}</p>
        </div>
      </div>
      {paymentsEnabled && (
        <Button asChild size="sm" className="shrink-0 self-start sm:self-auto">
          <Link to="/pricing">Upgrade to Pro</Link>
        </Button>
      )}
    </div>
  );
}
