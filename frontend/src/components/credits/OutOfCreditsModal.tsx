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
import { Coins, ArrowUpCircle } from 'lucide-react';

export function OutOfCreditsModal() {
  const showOutOfCredits = useChatStore((s) => s.showOutOfCredits);
  const setShowOutOfCredits = useChatStore((s) => s.setShowOutOfCredits);
  const navigate = useNavigate();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  // Payments are gated while we migrate payout providers — hide the purchase CTA.
  const paymentsEnabled = isFeatureEnabled('subscription');

  useEffect(() => {
    if (showOutOfCredits) {
      trackConversion('upgrade_modal_shown', { source: 'out_of_credits' });
      trackInteraction('upgrade_modal_shown', { source: 'out_of_credits' });
    }
  }, [showOutOfCredits]);

  return (
    <Dialog open={showOutOfCredits} onOpenChange={setShowOutOfCredits}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <Coins className="h-6 w-6 text-destructive" />
          </div>
          <DialogTitle className="text-center">You've hit your free limit</DialogTitle>
          <DialogDescription className="text-center">
            {paymentsEnabled
              ? "You've reached your free limit. To keep designing architectures, grab a day pass for full Pro access, or upgrade your plan."
              : "You've reached your free limit. Access will refresh at the start of your next billing period."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          {paymentsEnabled && (
            <Button
              className="w-full"
              onClick={() => {
                setShowOutOfCredits(false);
                navigate('/pricing');
              }}
            >
              <ArrowUpCircle className="mr-2 h-4 w-4" />
              View Plans & Day Passes
            </Button>
          )}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowOutOfCredits(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
