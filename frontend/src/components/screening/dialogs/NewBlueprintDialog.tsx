import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { screeningService, type InterviewBlueprint, type TrackStandards } from '@/services/screening.service';

const INDUSTRIES = [
  { value: 'FINTECH', label: 'Fintech' }, { value: 'PROPTECH', label: 'PropTech' },
  { value: 'ECOMMERCE', label: 'E-Commerce' }, { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'SAAS', label: 'SaaS' }, { value: 'LOGISTICS', label: 'Logistics' },
  { value: 'EDTECH', label: 'EdTech' }, { value: 'MEDIA', label: 'Media' },
  { value: 'GAMING', label: 'Gaming' }, { value: 'SOCIAL', label: 'Social' },
  { value: 'MARKETPLACE', label: 'Marketplace' }, { value: 'OTHER', label: 'Other' },
];

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  teamId: string;
  tracks: TrackStandards[];
  onCreated: (bp: InterviewBlueprint) => void;
};

export function NewBlueprintDialog({ open, onOpenChange, teamId, tracks, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [industry, setIndustry] = useState('');
  const [role, setRole] = useState('');
  const [level, setLevel] = useState('senior');
  const [mode, setMode] = useState<'QUIZ' | 'CHAT' | 'QUIZ_THEN_CHAT'>('QUIZ');
  const [trackId, setTrackId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !industry || !role) return;
    setSubmitting(true);
    try {
      const bp = await screeningService.createBlueprint(teamId, {
        title, industry, role, level, screeningMode: mode,
        trackId: trackId || undefined,
      });
      onCreated(bp);
      onOpenChange(false);
      setTitle(''); setIndustry(''); setRole(''); setMode('QUIZ'); setTrackId('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] screening-revamp">
        <DialogHeader>
          <DialogTitle>New Interview Blueprint</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Senior Backend, 2026" required />
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Industry</Label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="flex h-10 w-full rounded-sm px-3 py-2 text-sm"
              style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
              required
            >
              <option value="">Choose…</option>
              {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Track</Label>
            <select
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              className="flex h-10 w-full rounded-sm px-3 py-2 text-sm"
              style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
            >
              <option value="">No track (use company-wide standards)</option>
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
            <p className="text-[11px] italic" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
              Scopes the AI to this discipline's skills and tech stack.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Role</Label>
            <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Senior Backend Engineer" required />
          </div>
          <div className="space-y-1.5">
            <Label className="atelier-smallcaps text-[10.5px]">Level</Label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="flex h-10 w-full rounded-sm px-3 py-2 text-sm"
              style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
            >
              <option value="junior">Junior</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
              <option value="staff">Staff</option>
              <option value="lead">Lead</option>
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="atelier-smallcaps text-[10.5px]">Screening mode</Label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { value: 'QUIZ' as const, label: 'Quiz', desc: 'MCQ + short-answer' },
                { value: 'CHAT' as const, label: 'Live chat', desc: 'Voice interview with AI' },
                { value: 'QUIZ_THEN_CHAT' as const, label: 'Quiz → Chat', desc: 'Voice for those who pass' },
              ]).map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMode(m.value)}
                  className="rounded-sm p-3 text-left transition-all"
                  style={{
                    border: `1px solid ${mode === m.value ? 'var(--atelier-ochre)' : 'var(--atelier-rule-strong)'}`,
                    background: mode === m.value ? 'var(--atelier-ochre-soft)' : 'transparent',
                  }}
                >
                  <p className="atelier-display text-base" style={{ fontWeight: 500 }}>{m.label}</p>
                  <p className="text-[11px] mt-0.5 italic" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
                    {m.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="atelier-btn-ochre">
              {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Create blueprint
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
