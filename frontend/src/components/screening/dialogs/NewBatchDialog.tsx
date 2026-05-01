import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { screeningService, type ScreeningBatch, type InterviewBlueprint } from '@/services/screening.service';

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  teamId: string;
  blueprints: InterviewBlueprint[];
  onCreated: (batch: ScreeningBatch) => void;
};

export function NewBatchDialog({ open, onOpenChange, teamId, blueprints, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [blueprintId, setBlueprintId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !blueprintId) return;
    setSubmitting(true);
    try {
      const batch = await screeningService.createBatch(teamId, {
        title, blueprintId, deadline: deadline || undefined,
      });
      onCreated(batch);
      onOpenChange(false);
      setTitle(''); setBlueprintId(''); setDeadline('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] screening-revamp">
        <DialogHeader>
          <DialogTitle>New Screening Batch</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Batch title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Q1 Backend Hiring" required />
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Blueprint</Label>
            <select
              value={blueprintId}
              onChange={(e) => setBlueprintId(e.target.value)}
              className="flex h-10 w-full rounded-sm px-3 py-2 text-sm"
              style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
              required
            >
              <option value="">Choose blueprint…</option>
              {blueprints.map((bp) => (
                <option key={bp.id} value={bp.id}>{bp.title} — {bp.role}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Deadline (optional)</Label>
            <Input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="atelier-btn-ochre">
              {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Create batch
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
