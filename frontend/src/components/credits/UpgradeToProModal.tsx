import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { trackConversion } from '@/services/analytics';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Sparkles, ArrowUpCircle } from 'lucide-react';

/**
 * Shown when a free user hits a Pro-gated action — currently a SECOND system
 * design after their one free "taste". Distinct from OutOfCreditsModal: this is
 * an aspirational upgrade moment ("keep building"), not a depletion warning.
 */
const UPGRADE_COPY = {
  design: {
    title: 'Upgrade to keep building',
    description:
      "You've used your free design. Learning stays free — but the system " +
      'design tool is a Pro feature. Upgrade to design unlimited systems ' +
      'with the full-power tutor.',
  },
  'learn-daily': {
    title: "That's today's free lesson",
    description:
      "You've finished your free lesson for today. Upgrade to Pro for " +
      'unlimited lessons with the full-power tutor — or come back tomorrow ' +
      'for another free one.',
  },
  walkthrough: {
    title: 'Upgrade for unlimited walkthroughs',
    description:
      'Free gives you one walkthrough a day on the lighter model. Pro unlocks ' +
      'unlimited, full-power walkthroughs — richer steps and diagrams — plus ' +
      'spoken voice narration.',
  },
} as const;

export function UpgradeToProModal() {
  const showUpgradeToPro = useChatStore((s) => s.showUpgradeToPro);
  const upgradeReason = useChatStore((s) => s.upgradeReason);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const navigate = useNavigate();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const paymentsEnabled = isFeatureEnabled('subscription');
  const copy = UPGRADE_COPY[upgradeReason] ?? UPGRADE_COPY.design;

  useEffect(() => {
    if (showUpgradeToPro) {
      trackConversion('upgrade_modal_shown', {
        source: 'upgrade_to_pro',
        reason: upgradeReason,
      });
    }
  }, [showUpgradeToPro, upgradeReason]);

  return (
    <Dialog open={showUpgradeToPro} onOpenChange={setShowUpgradeToPro}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">{copy.title}</DialogTitle>
          <DialogDescription className="text-center">
            {copy.description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          {paymentsEnabled && (
            <Button
              className="w-full"
              onClick={() => {
                setShowUpgradeToPro(false);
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
            onClick={() => setShowUpgradeToPro(false)}
          >
            Maybe later
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
