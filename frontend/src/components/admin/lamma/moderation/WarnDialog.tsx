import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/lib/toast';
import { lammaModerationService } from '@/services/lamma/moderation.service';
import { WARN_MAX, WARN_PHRASES, type ModerationTarget } from './moderation-text';

/** The warn form: ready reasons, and Block offered to someone warned before. */
export function WarnDialog({
  target,
  roomId,
  onClose,
  onWarned,
  onBlockInstead,
}: {
  target: ModerationTarget | null;
  roomId?: string;
  onClose: () => void;
  onWarned: () => void;
  onBlockInstead: (target: ModerationTarget, reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [shownFor, setShownFor] = useState<string | null>(null);

  // A fresh reason for each player the dialog opens on.
  if (target && shownFor !== target.id) {
    setShownFor(target.id);
    setReason('');
    setBusy(false);
  }

  const trimmed = reason.trim();
  const ready = !busy && trimmed.length >= 2;
  const earlier = target?.warningCount ?? 0;

  const submit = async () => {
    if (!target || !ready) return;
    setBusy(true);
    try {
      const res = await lammaModerationService.warn(target.id, trimmed, roomId);
      toast.success(
        res.warningCount > 1
          ? `${target.name} is warned (${res.warningCount} warnings in all)`
          : `${target.name} is warned`,
      );
      onWarned();
    } catch {
      setBusy(false);
    }
  };

  return (
    <Dialog open={target !== null} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Warn {target?.name}</DialogTitle>
          <DialogDescription>
            The app shows the warning at once, or the next time they open it, until they tap
            “I understand”. It stays on their record.
          </DialogDescription>
        </DialogHeader>
        {earlier > 0 && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              {earlier === 1 ? 'They were warned once before.' : `They were warned ${earlier} times before.`}{' '}
              You can warn them again or block them instead.
            </div>
          </div>
        )}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {WARN_PHRASES.map((p) => (
              <Button
                key={p.label}
                type="button"
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => setReason(p.text)}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <Label htmlFor="lamma-warn-reason">What they did (they read this as written)</Label>
          <Textarea
            id="lamma-warn-reason"
            dir="auto"
            rows={3}
            maxLength={WARN_MAX}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            autoFocus
          />
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          {earlier > 0 && target ? (
            <Button
              variant="destructive"
              onClick={() => onBlockInstead(target, trimmed)}
              disabled={busy}
            >
              Block instead…
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={!ready}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Send warning
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
