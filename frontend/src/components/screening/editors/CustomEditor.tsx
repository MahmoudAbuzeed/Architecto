import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StringListEditor } from './StringListEditor';
import type { CustomContent } from './types';

interface Props {
  content: CustomContent;
  onChange: (next: CustomContent) => void;
}

export function CustomEditor({ content, onChange }: Props) {
  const set = <K extends keyof CustomContent>(key: K, value: CustomContent[K]) =>
    onChange({ ...content, [key]: value });

  return (
    <div className="space-y-4 text-xs">
      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Instructions</Label>
        <Textarea
          rows={3}
          value={content.instructions ?? ''}
          onChange={(e) => set('instructions', e.target.value)}
          className="text-[11px]"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Deliverable format</Label>
        <Input
          value={content.deliverableFormat ?? ''}
          onChange={(e) => set('deliverableFormat', e.target.value)}
          placeholder="e.g. PDF, slide deck, link"
          className="h-7 text-[11px]"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Prompts</Label>
        <StringListEditor
          values={content.prompts ?? []}
          onChange={(v) => set('prompts', v)}
          placeholder="Prompt…"
          addLabel="Add prompt"
          multiline
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Rubric note (visible to candidate)</Label>
        <Textarea
          rows={2}
          value={content.rubricVisibleToCandidate ?? ''}
          onChange={(e) => set('rubricVisibleToCandidate', e.target.value)}
          className="text-[11px]"
        />
      </div>
    </div>
  );
}
