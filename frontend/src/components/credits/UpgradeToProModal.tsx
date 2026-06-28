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
export function UpgradeToProModal() {
  const showUpgradeToPro = useChatStore((s) => s.showUpgradeToPro);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const navigate = useNavigate();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const paymentsEnabled = isFeatureEnabled('subscription');

  useEffect(() => {
    if (showUpgradeToPro) {
      trackConversion('upgrade_modal_shown', { source: 'upgrade_to_pro' });
    }
  }, [showUpgradeToPro]);

  return (
    <Dialog open={showUpgradeToPro} onOpenChange={setShowUpgradeToPro}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">
            Upgrade to keep building
          </DialogTitle>
          <DialogDescription className="text-center">
            You've used your free design. Learning stays free — but the system
            design tool is a Pro feature. Upgrade to design unlimited systems
            with the full-power tutor.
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
