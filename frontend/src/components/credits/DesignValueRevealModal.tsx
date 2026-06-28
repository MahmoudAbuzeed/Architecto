import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { trackConversion } from '@/services/analytics';
import { Sparkles, Infinity as InfinityIcon, Brain, Volume2, Compass, ArrowUpCircle } from 'lucide-react';

/**
 * Shown the moment a free user's FIRST design finishes generating — the peak
 * intent moment. Unlike UpgradeToProModal (which fires on a 2nd-design ATTEMPT),
 * this celebrates the design they just made and frames Pro as "do more with
 * THIS". Copy stays truthful and never names internal models, matching the tone
 * in lib/pro-nudges.ts.
 */
const VALUE_POINTS = [
  {
    icon: InfinityIcon,
    title: 'Refine it, unlimited',
    body: 'Iterate on this design as many times as you want — free gives you one.',
  },
  {
    icon: Brain,
    title: 'A smarter brain',
    body: 'Re-run it through the genius-tier model for deeper tradeoffs and edge cases.',
  },
  {
    icon: Volume2,
    title: 'Hear it out loud',
    body: 'Have your architecture read aloud while you review.',
  },
  {
    icon: Compass,
    title: 'Career Path mode',
    body: 'Turn what you build into a guided path toward your target role.',
  },
];

export function DesignValueRevealModal() {
  const showValueReveal = useChatStore((s) => s.showValueReveal);
  const setShowValueReveal = useChatStore((s) => s.setShowValueReveal);
  const navigate = useNavigate();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const paymentsEnabled = isFeatureEnabled('subscription');

  useEffect(() => {
    if (showValueReveal) {
      trackConversion('value_reveal_shown');
    }
  }, [showValueReveal]);

  return (
    <Dialog open={showValueReveal} onOpenChange={setShowValueReveal}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">
            Nice — your first design is done
          </DialogTitle>
          <DialogDescription className="text-center">
            That was your one free design on us. Here's what Pro unlocks for the
            ones that come next.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-2 sm:grid-cols-2">
          {VALUE_POINTS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="flex gap-3 rounded-lg border border-border bg-card p-3"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          {paymentsEnabled && (
            <Button
              className="w-full"
              onClick={() => {
                trackConversion('value_reveal_cta_clicked');
                setShowValueReveal(false);
                navigate('/pricing');
              }}
            >
              <ArrowUpCircle className="mr-2 h-4 w-4" />
              See Pro plans
            </Button>
          )}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowValueReveal(false)}
          >
            Keep exploring
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            <Badge variant="secondary" className="mr-1">
              Free
            </Badge>
            Learning always stays free.
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
