import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { HrOnlyBadge } from './HrOnlyBadge';
import { StringListEditor } from './StringListEditor';
import type { SystemDesignContent } from './types';

interface Props {
  content: SystemDesignContent;
  onChange: (next: SystemDesignContent) => void;
}

export function SystemDesignEditor({ content, onChange }: Props) {
  const set = <K extends keyof SystemDesignContent>(key: K, value: SystemDesignContent[K]) =>
    onChange({ ...content, [key]: value });

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Title</Label>
          <Input
            value={content.title ?? ''}
            onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. Design a URL shortener at 10k QPS"
            className="h-7 text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Duration (min)</Label>
          <Input
            type="number"
            min={0}
            value={content.expectedDurationMinutes ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              set('expectedDurationMinutes', v === '' ? undefined : Number(v));
            }}
            className="h-7 text-[11px] w-24"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Scenario (markdown, shown to candidate)</Label>
        <Textarea
          rows={5}
          value={content.scenario ?? ''}
          onChange={(e) => set('scenario', e.target.value)}
          placeholder="Describe the product, the users, the rough scale. The candidate will design an architecture for this."
          className="text-[11px]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Scale hints</Label>
          <StringListEditor
            values={content.scaleHints ?? []}
            onChange={(v) => set('scaleHints', v)}
            placeholder="e.g. 1M DAU, 10k writes/sec peak, 99.9% availability"
            addLabel="Add hint"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Out of scope</Label>
          <StringListEditor
            values={content.outOfScope ?? []}
            onChange={(v) => set('outOfScope', v)}
            placeholder="e.g. payments, mobile clients"
            addLabel="Add"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Functional requirements</Label>
          <StringListEditor
            values={content.functionalRequirements ?? []}
            onChange={(v) => set('functionalRequirements', v)}
            placeholder="e.g. shorten a URL, redirect, click stats"
            addLabel="Add"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Non-functional requirements</Label>
          <StringListEditor
            values={content.nonFunctionalRequirements ?? []}
            onChange={(v) => set('nonFunctionalRequirements', v)}
            placeholder="e.g. p99 redirect latency &lt; 100ms"
            addLabel="Add"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">
          Must-cover topics (the AI reviewer checks each)
        </Label>
        <StringListEditor
          values={content.mustCover ?? []}
          onChange={(v) => set('mustCover', v)}
          placeholder="e.g. data store choice, caching layer, rate limiting, failure modes"
          addLabel="Add must-cover"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Evaluation dimensions</Label>
        <StringListEditor
          values={content.evaluationDimensions ?? []}
          onChange={(v) => set('evaluationDimensions', v)}
          placeholder="e.g. component selection, scaling reasoning, tradeoff articulation"
          addLabel="Add"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
          Reference architecture notes <HrOnlyBadge label="grounds the AI reviewer; never shown to candidate" />
        </Label>
        <Textarea
          rows={5}
          value={content.referenceArchitectureNotes ?? ''}
          onChange={(e) => set('referenceArchitectureNotes', e.target.value)}
          placeholder="1-2 paragraphs of what a strong answer looks like. The AI reviewer uses this to ground its scoring — be specific."
          className="text-[11px]"
        />
      </div>
    </div>
  );
}
