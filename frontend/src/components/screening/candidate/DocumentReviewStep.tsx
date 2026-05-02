import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';
import type { DocumentReviewContent } from '../editors/types';

interface Finding {
  category: string;
  severity: 'high' | 'medium' | 'low';
  summary: string;
  suggestion?: string;
}

interface Props {
  content: DocumentReviewContent;
  onSubmit: (submission: { findings: Finding[]; freeText: string }) => Promise<void>;
  submitting: boolean;
}

export function DocumentReviewStep({ content, onSubmit, submitting }: Props) {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [freeText, setFreeText] = useState('');
  const structured = content.submissionFormat !== 'free-text-review';

  function update(i: number, patch: Partial<Finding>) {
    setFindings((arr) => arr.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  }
  function add() {
    setFindings((arr) => [...arr, { category: 'correctness', severity: 'medium', summary: '' }]);
  }
  function remove(i: number) {
    setFindings((arr) => arr.filter((_, idx) => idx !== i));
  }

  return (
    <div className="space-y-4">
      {content.documentTitle && <h3 className="text-base font-semibold">{content.documentTitle}</h3>}
      {content.reviewPrompt && <p className="text-sm italic text-muted-foreground">{content.reviewPrompt}</p>}
      {content.documentMarkdown && (
        <div className="rounded border bg-muted/30 p-4 text-sm prose prose-sm max-w-none dark:prose-invert">
          <ReactMarkdown>{content.documentMarkdown}</ReactMarkdown>
        </div>
      )}

      {structured ? (
        <div className="space-y-3">
          <Label className="text-xs text-muted-foreground">Findings</Label>
          {findings.map((f, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_3fr_auto] gap-2 items-start rounded border p-2">
              <select
                value={f.severity}
                onChange={(e) => update(i, { severity: e.target.value as Finding['severity'] })}
                className="h-8 rounded-md border bg-background px-2 text-xs"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <input
                value={f.category}
                onChange={(e) => update(i, { category: e.target.value })}
                placeholder="category"
                className="h-8 rounded-md border bg-background px-2 text-xs"
              />
              <Textarea
                rows={2}
                value={f.summary}
                onChange={(e) => update(i, { summary: e.target.value })}
                placeholder="What's wrong + why it matters + what to do"
                className="text-xs"
              />
              <Button size="sm" variant="ghost" onClick={() => remove(i)}>×</Button>
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={add}>+ Add finding</Button>
        </div>
      ) : (
        <Textarea
          rows={8}
          value={freeText}
          onChange={(e) => setFreeText(e.target.value)}
          placeholder="Write your review here…"
        />
      )}

      <div className="flex justify-end pt-3 border-t">
        <Button onClick={() => onSubmit({ findings, freeText })} disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
          Submit review
        </Button>
      </div>
    </div>
  );
}
