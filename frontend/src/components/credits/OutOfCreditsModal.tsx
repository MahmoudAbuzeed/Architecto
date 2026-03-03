import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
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

  return (
    <Dialog open={showOutOfCredits} onOpenChange={setShowOutOfCredits}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <Coins className="h-6 w-6 text-destructive" />
          </div>
          <DialogTitle className="text-center">Out of Credits</DialogTitle>
          <DialogDescription className="text-center">
            You've used all your available credits. To continue designing
            architectures, you can purchase a credit top-up or upgrade your
            plan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          <Button
            className="w-full"
            onClick={() => {
              setShowOutOfCredits(false);
              navigate('/pricing');
            }}
          >
            <ArrowUpCircle className="mr-2 h-4 w-4" />
            View Plans & Top-Ups
          </Button>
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
