import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { Loader2, FileCheck2 } from 'lucide-react';
import { screeningService, type CandidateScreening, type InterviewBlueprint } from '@/services/screening.service';
import { tokenStorage } from '@/lib/tokenStorage';

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  teamId: string;
  blueprints: InterviewBlueprint[];
  defaultBlueprintId?: string;
  onCreated: (cand: CandidateScreening) => void;
};

function friendlyUploadError(rawMsg: string): string {
  if (rawMsg.includes('S3 bucket not configured')) {
    return 'File storage (S3) is not configured. Add AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY to backend/.env and restart.';
  }
  return rawMsg;
}

export function NewCandidateDialog({ open, onOpenChange, teamId, blueprints, defaultBlueprintId, onCreated }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [blueprintId, setBlueprintId] = useState(defaultBlueprintId ?? '');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorDialog, setErrorDialog] = useState<{ title: string; message: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !blueprintId) return;
    if (!cvFile) {
      setErrorDialog({
        title: 'CV required',
        message: 'Please attach a CV — required so we can score before sending the task.',
      });
      return;
    }
    setSubmitting(true);
    try {
      setUploading(true);
      const token = tokenStorage.getAccessToken() ?? '';
      // NOTE: backend expects raw body with file's Content-Type, not multipart/form-data.
      const res = await fetch('/api/upload/cv', {
        method: 'POST',
        headers: { 'Content-Type': cvFile.type, Authorization: `Bearer ${token}` },
        body: cvFile,
      });
      if (!res.ok) throw new Error('CV upload failed');
      const { url: cvUrl } = (await res.json()) as { url: string };
      setUploading(false);

      const cand = await screeningService.addCandidate(teamId, {
        candidateName: name, candidateEmail: email, blueprintId, cvUrl,
      });
      onCreated(cand);
      onOpenChange(false);
      setName(''); setEmail(''); setCvFile(null);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message
        || 'Failed to add candidate';
      setErrorDialog({ title: 'Could not add candidate', message: friendlyUploadError(msg) });
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  }

  return (
    <>
    <ErrorDialog
      open={!!errorDialog}
      onOpenChange={(o) => { if (!o) setErrorDialog(null); }}
      title={errorDialog?.title}
      message={errorDialog?.message ?? ''}
    />
    <Dialog
      open={open}
      onOpenChange={(o) => { onOpenChange(o); if (!o) setCvFile(null); }}
    >
      <DialogContent className="sm:max-w-[520px] screening-revamp">
        <DialogHeader>
          <DialogTitle>Add Candidate</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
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
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="atelier-smallcaps text-[10.5px]">
              CV <span style={{ color: 'var(--atelier-rust)' }}>*</span>
            </Label>
            <Input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
              required
            />
            <p className="text-[11px] italic" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
              Required so we can score the candidate before you send the task.
            </p>
            {cvFile && (
              <p className="text-xs flex items-center gap-1" style={{ color: 'var(--atelier-sage)' }}>
                <FileCheck2 className="h-3 w-3" /> {cvFile.name}
              </p>
            )}
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => { onOpenChange(false); setCvFile(null); }}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || uploading || !cvFile} className="atelier-btn-ochre">
              {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {uploading ? 'Uploading CV…' : submitting ? 'Analyzing CV…' : 'Add candidate'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
