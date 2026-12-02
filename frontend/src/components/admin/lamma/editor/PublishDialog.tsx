import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { PublishStatus } from '@/services/lamma/quiz.service';
import { PUBLISH_CHOICES } from './publish';

/** Where the published version goes: public, a pick, unlisted or private. */
export function PublishDialog({
  open,
  onClose,
  onPublish,
  initial = 'LAB',
}: {
  open: boolean;
  onClose: () => void;
  onPublish: (status: PublishStatus) => Promise<void>;
  initial?: PublishStatus;
}) {
  const [status, setStatus] = useState<PublishStatus>(initial);
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    try {
      await onPublish(status);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Publish this version</DialogTitle>
          <DialogDescription>
            Players get the new version at once; a match already running keeps its old one.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {PUBLISH_CHOICES.map((c) => (
            <label
              key={c.status}
              className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${status === c.status ? 'border-primary bg-primary/5' : 'border-border'}`}
            >
              <input
                type="radio"
                name="publish-status"
                className="mt-1 h-4 w-4 accent-primary"
                checked={status === c.status}
                onChange={() => setStatus(c.status)}
              />
              <span>
                <span className="block text-sm font-medium">{c.label}</span>
                <span className="block text-xs text-muted-foreground">{c.description}</span>
              </span>
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void go()} disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
