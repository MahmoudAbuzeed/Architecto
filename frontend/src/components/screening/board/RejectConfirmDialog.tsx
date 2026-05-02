import { useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, ThumbsDown } from 'lucide-react';

type Props = {
  open: boolean;
  candidateName: string;
  onCancel: () => void;
  onConfirm: (notes: string) => Promise<void>;
};

export function RejectConfirmDialog({ open, candidateName, onCancel, onConfirm }: Props) {
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setNotes('');
      setError(null);
      setSubmitting(false);
    }
  }

  async function handleConfirm() {
    if (!notes.trim()) {
      setError('Notes are required when rejecting a candidate.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm(notes.trim());
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error).message ||
        'Failed to reject candidate.';
      setError(msg);
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && !submitting && onCancel()}>
      <DialogContent className="screening-revamp sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ThumbsDown className="h-4 w-4" style={{ color: 'var(--atelier-rust)' }} />
            Reject {candidateName}?
          </DialogTitle>
          <DialogDescription>
            This moves the candidate to Rejected. Notes are required and will be stored on the
            candidate's record. Sending the rejection email is a separate explicit action.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label htmlFor="reject-notes" className="text-xs">
            Reason / notes
          </Label>
          <Textarea
            id="reject-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Strong CV but interview answers were thin on system design."
            rows={4}
            disabled={submitting}
          />
          {error && (
            <p className="text-[12px]" style={{ color: 'var(--atelier-rust)' }}>
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="atelier-btn-ghost px-3 py-1.5 rounded-sm text-[12px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting || !notes.trim()}
            className="px-3 py-1.5 rounded-sm text-[12px] inline-flex items-center gap-1.5 font-medium text-white disabled:opacity-50"
            style={{ background: 'var(--atelier-rust)' }}
          >
            {submitting ? <Loader2 className="h-3 w-3 animate-spin" /> : <ThumbsDown className="h-3 w-3" />}
            Reject candidate
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
