import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';
import type { CustomContent } from '../editors/types';

interface Props {
  content: CustomContent;
  onSubmit: (submission: { responses: Record<string, string>; notes: string }) => Promise<void>;
  submitting: boolean;
}

export function CustomStep({ content, onSubmit, submitting }: Props) {
  const prompts = content.prompts ?? [];
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');

  return (
    <div className="space-y-4">
      {content.instructions && <p className="text-sm">{content.instructions}</p>}
      {content.deliverableFormat && (
        <p className="text-xs text-muted-foreground">
          <strong>Deliverable:</strong> {content.deliverableFormat}
        </p>
      )}

      {prompts.map((p, i) => (
        <div key={i} className="space-y-1">
          <Label className="text-xs text-muted-foreground">Prompt {i + 1}</Label>
          <p className="text-sm">{p}</p>
          <Textarea
            rows={4}
            value={responses[String(i)] ?? ''}
            onChange={(e) => setResponses((prev) => ({ ...prev, [String(i)]: e.target.value }))}
          />
        </div>
      ))}

      {prompts.length === 0 && (
        <Textarea
          rows={8}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Your response…"
        />
      )}

      {content.rubricVisibleToCandidate && (
        <p className="text-xs italic text-muted-foreground">{content.rubricVisibleToCandidate}</p>
      )}

      <div className="flex justify-end pt-3 border-t">
        <Button onClick={() => onSubmit({ responses, notes })} disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
          Submit
        </Button>
      </div>
    </div>
  );
}
