import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { HrOnlyBadge } from './HrOnlyBadge';
import type { DocumentReviewContent, DocumentReviewFinding } from './types';

interface Props {
  content: DocumentReviewContent;
  onChange: (next: DocumentReviewContent) => void;
}

const SEVERITIES = ['low', 'medium', 'high', 'critical'];

export function DocumentReviewEditor({ content, onChange }: Props) {
  const set = <K extends keyof DocumentReviewContent>(key: K, value: DocumentReviewContent[K]) =>
    onChange({ ...content, [key]: value });

  const findings = content.expectedFindings ?? [];
  const setFinding = (i: number, patch: Partial<DocumentReviewFinding>) => {
    const next = findings.slice();
    next[i] = { ...next[i], ...patch };
    set('expectedFindings', next);
  };
  const removeFinding = (i: number) =>
    set('expectedFindings', findings.filter((_, idx) => idx !== i));
  const addFinding = () =>
    set('expectedFindings', [
      ...findings,
      { id: `finding-${Date.now()}`, category: '', summary: '', severity: 'medium' },
    ]);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Document title</Label>
          <Input
            value={content.documentTitle ?? ''}
            onChange={(e) => set('documentTitle', e.target.value)}
            className="h-7 text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Document type</Label>
          <Input
            value={content.documentType ?? ''}
            onChange={(e) => set('documentType', e.target.value)}
            placeholder="e.g. PRD, contract, design doc"
            className="h-7 text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Submission format</Label>
          <Input
            value={content.submissionFormat ?? ''}
            onChange={(e) => set('submissionFormat', e.target.value)}
            placeholder="e.g. annotated comments"
            className="h-7 text-[11px]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Review prompt (instructions to candidate)</Label>
        <Textarea
          rows={2}
          value={content.reviewPrompt ?? ''}
          onChange={(e) => set('reviewPrompt', e.target.value)}
          className="text-[11px]"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Document the candidate reviews (markdown)</Label>
        <Textarea
          rows={10}
          value={content.documentMarkdown ?? ''}
          onChange={(e) => set('documentMarkdown', e.target.value)}
          className="text-[11px] font-mono"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
          Embedded issues the reviewer expects to be found <HrOnlyBadge />
        </Label>
        {findings.map((f, i) => (
          <div key={f.id ?? i} className="grid grid-cols-[120px_120px_1fr_auto] gap-1.5 items-start">
            <select
              value={f.severity}
              onChange={(e) => setFinding(i, { severity: e.target.value })}
              className="h-7 rounded-md border border-input bg-background px-2 text-[11px]"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <Input
              value={f.category}
              onChange={(e) => setFinding(i, { category: e.target.value })}
              placeholder="Category"
              className="h-7 text-[11px]"
            />
            <Input
              value={f.summary}
              onChange={(e) => setFinding(i, { summary: e.target.value })}
              placeholder="Short description of the issue"
              className="h-7 text-[11px]"
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => removeFinding(i)}
              aria-label="Remove finding"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
        <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]" onClick={addFinding}>
          <Plus className="h-3 w-3 mr-1" /> Add embedded issue
        </Button>
      </div>
    </div>
  );
}
