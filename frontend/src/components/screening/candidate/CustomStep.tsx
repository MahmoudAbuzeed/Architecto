import { forwardRef, useImperativeHandle, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CustomContent } from '../editors/types';
import type { StepHandle } from './step-handle';

interface Props {
  content: CustomContent;
}

export const CustomStep = forwardRef<StepHandle, Props>(function CustomStep({ content }, ref) {
  const prompts = content.prompts ?? [];
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');

  useImperativeHandle(ref, () => ({
    getSubmission: () => ({ responses, notes }),
    hasContent: () =>
      Object.values(responses).some((v) => v.trim().length > 0) || notes.trim().length > 0,
  }), [responses, notes]);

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
    </div>
  );
});
