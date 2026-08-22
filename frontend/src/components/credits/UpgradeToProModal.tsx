import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { trackConversion } from '@/services/analytics';
import { trackInteraction } from '@/lib/activity-tracker';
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
import { GradientText } from '@/components/animations/GradientText';
import { GradientMesh } from '@/components/animations/GradientMesh';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { StarBorder } from '@/components/animations/StarBorder';
import { useSpotlightMove } from '@/hooks/useSpotlightMove';

/**
 * Shown when a free user hits a Pro-gated action after their one free "taste" of
 * a feature. Distinct from OutOfCreditsModal: this is an aspirational upgrade
 * moment ("keep building"), not a depletion warning. The copy is keyed on the
 * `upgradeReason` in the chat store so each locked feature gets its own message
 * — passing no reason falls back to `design`. Keep the tone playful.
 */
const UPGRADE_COPY = {
  design: {
    title: 'One masterpiece down. Ready for more?',
    description:
      "You've used your one free design. Learning stays free forever — but the " +
      'system design tool is a Pro thing. Go Pro for unlimited systems and the ' +
      'big-brain AI that never runs out of ideas.',
  },
  'learn-daily': {
    title: "You crushed today's free lesson",
    description:
      'Come back tomorrow for another free one — or go Pro now for unlimited ' +
      'lessons with the full-power tutor. Your brain called; it wants seconds.',
  },
  walkthrough: {
    title: "That's a wrap on today's free walkthrough",
    description:
      'Free gets you one walkthrough a day on the lighter model. Pro unlocks ' +
      'unlimited, full-power walkthroughs — richer steps, cleaner diagrams, and ' +
      'a voice that reads it all aloud like your own private documentary.',
  },
  career: {
    title: 'Your roadmap wants a sequel',
    description:
      "You've used your one free AI career path. Pro unlocks unlimited roadmaps " +
      'that actually adapt to you — because "wing it" isn\'t a career strategy.',
  },
  'company-prep': {
    title: 'One company down, a whole industry to go',
    description:
      "You've used your free company prep. Pro builds tailored game plans for as " +
      'many companies as you want — so you show up knowing more than the recruiter.',
  },
  interview: {
    title: 'Nervous? That was just the warm-up',
    description:
      "You've used your free interview practice. Pro gives you unlimited reps " +
      'with the full-power interviewer, until "tell me about yourself" stops ' +
      'being terrifying.',
  },
  mock: {
    title: 'Plot twist: the real one is scarier',
    description:
      "You've used your free mock interview. Pro unlocks unlimited mocks so the " +
      "real thing feels like a rerun you've already aced.",
  },
  'generate-topics': {
    title: "The tutor's out of free ideas (for today)",
    description:
      "You've used your free AI-generated topics. Pro lets the tutor conjure " +
      'unlimited custom lessons on anything you throw at it. The built-in tracks ' +
      'stay free, always.',
  },
  voice: {
    title: 'The AI would love to read this aloud',
    description:
      'Voice mode is a Pro feature — let the AI narrate your designs in a calm, ' +
      'confident voice while you nod thoughtfully. Talking to it (the mic) stays ' +
      'free; giving it a voice back is Pro.',
  },
} as const;

export function UpgradeToProModal() {
  const showUpgradeToPro = useChatStore((s) => s.showUpgradeToPro);
  const upgradeReason = useChatStore((s) => s.upgradeReason);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const navigate = useNavigate();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const paymentsEnabled = isFeatureEnabled('subscription');
  const onSpotlightMove = useSpotlightMove();
  const copy = UPGRADE_COPY[upgradeReason] ?? UPGRADE_COPY.design;

  useEffect(() => {
    if (showUpgradeToPro) {
      trackConversion('upgrade_modal_shown', {
        source: 'upgrade_to_pro',
        reason: upgradeReason,
      });
      trackInteraction('upgrade_modal_shown', {
        source: 'upgrade_to_pro',
        reason: upgradeReason,
      });
    }
  }, [showUpgradeToPro, upgradeReason]);

  return (
    <Dialog open={showUpgradeToPro} onOpenChange={setShowUpgradeToPro}>
      <DialogContent
        className="group sm:max-w-md"
        onPointerMove={onSpotlightMove}
      >
        {/* React Bits-style ambience. Kept in its own full-bleed, clipped layer
            so it never overrides DialogContent's fixed centering or its
            overflow-y-auto; each primitive self-gates on reduced motion. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
        >
          <GradientMesh />
          <SpotlightOverlay
            color="color-mix(in oklab, var(--primary) 22%, transparent)"
            size={360}
          />
        </div>
        <div className="relative z-10">
          <DialogHeader>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">
              <GradientText>{copy.title}</GradientText>
            </DialogTitle>
            <DialogDescription className="text-center">
              {copy.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-col gap-2 sm:flex-col">
            {paymentsEnabled && (
              <StarBorder rounded="rounded-md" className="w-full">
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
              </StarBorder>
            )}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowUpgradeToPro(false)}
            >
              Maybe later
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
