import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { HrOnlyBadge } from './HrOnlyBadge';
import { StringListEditor } from './StringListEditor';
import type { ChatContent } from './types';

interface Props {
  content: ChatContent;
  onChange: (next: ChatContent) => void;
}

export function ChatEditor({ content, onChange }: Props) {
  const set = <K extends keyof ChatContent>(key: K, value: ChatContent[K]) =>
    onChange({ ...content, [key]: value });

  const plan = content.conversationPlan ?? [];

  const setTopic = (i: number, patch: Partial<{ topic: string; questions: string[]; depth?: string }>) => {
    const next = plan.slice();
    next[i] = { ...next[i], ...patch };
    set('conversationPlan', next);
  };
  const removeTopic = (i: number) => set('conversationPlan', plan.filter((_, idx) => idx !== i));
  const addTopic = () =>
    set('conversationPlan', [...plan, { topic: '', questions: [], depth: '' }]);

  return (
    <div className="space-y-4 text-xs">
      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
          Interviewer persona <HrOnlyBadge label="AI prompt" />
        </Label>
        <Textarea
          rows={2}
          value={content.interviewerPersona ?? ''}
          onChange={(e) => set('interviewerPersona', e.target.value)}
          placeholder="e.g. Senior backend engineer, friendly but probing."
          className="text-[11px]"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Opening message (sent to candidate)</Label>
        <Textarea
          rows={3}
          value={content.openingPrompt ?? ''}
          onChange={(e) => set('openingPrompt', e.target.value)}
          className="text-[11px]"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Expected duration (minutes)</Label>
        <Input
          type="number"
          min={0}
          value={content.expectedDurationMinutes ?? ''}
          onChange={(e) => {
            const v = e.target.value;
            set('expectedDurationMinutes', v === '' ? undefined : Number(v));
          }}
          className="h-7 text-[11px] w-32"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
          Conversation plan <HrOnlyBadge />
        </Label>
        {plan.map((t, i) => (
          <div key={i} className="rounded-md border p-3 space-y-2 bg-muted/20">
            <div className="flex items-start gap-2">
              <div className="flex-1 space-y-2">
                <div className="grid grid-cols-[1fr_140px] gap-2">
                  <Input
                    value={t.topic}
                    onChange={(e) => setTopic(i, { topic: e.target.value })}
                    placeholder="Topic, e.g. System design"
                    className="h-7 text-[11px]"
                  />
                  <Input
                    value={t.depth ?? ''}
                    onChange={(e) => setTopic(i, { depth: e.target.value })}
                    placeholder="Depth (shallow/deep)"
                    className="h-7 text-[11px]"
                  />
                </div>
                <div>
                  <Label className="text-[10px] text-muted-foreground">Questions on this topic</Label>
                  <StringListEditor
                    values={t.questions ?? []}
                    onChange={(v) => setTopic(i, { questions: v })}
                    placeholder="Question…"
                    addLabel="Add question"
                    multiline
                  />
                </div>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                onClick={() => removeTopic(i)}
                aria-label="Remove topic"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
        <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]" onClick={addTopic}>
          <Plus className="h-3 w-3 mr-1" /> Add topic
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Trap questions <HrOnlyBadge />
          </Label>
          <StringListEditor
            values={content.trapQuestions ?? []}
            onChange={(v) => set('trapQuestions', v)}
            placeholder="Trap question…"
            addLabel="Add trap"
            multiline
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Rapid-fire questions <HrOnlyBadge />
          </Label>
          <StringListEditor
            values={content.rapidFireQuestions ?? []}
            onChange={(v) => set('rapidFireQuestions', v)}
            placeholder="Quick question…"
            addLabel="Add rapid-fire"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Wrap-up message</Label>
        <Textarea
          rows={2}
          value={content.wrapUpPrompt ?? ''}
          onChange={(e) => set('wrapUpPrompt', e.target.value)}
          className="text-[11px]"
        />
      </div>
    </div>
  );
}
