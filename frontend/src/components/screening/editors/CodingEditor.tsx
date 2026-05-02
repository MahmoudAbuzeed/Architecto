import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { HrOnlyBadge } from './HrOnlyBadge';
import { StringListEditor } from './StringListEditor';
import type { CodingContent } from './types';

interface Props {
  content: CodingContent;
  onChange: (next: CodingContent) => void;
}

type TestCase = { input: string; expected: string };
type Example = { input: string; output: string; explanation?: string };

export function CodingEditor({ content, onChange }: Props) {
  const set = <K extends keyof CodingContent>(key: K, value: CodingContent[K]) =>
    onChange({ ...content, [key]: value });

  const updateTestList = (key: 'publicTestCases' | 'hiddenTestCases') => ({
    items: content[key] ?? [],
    update: (i: number, patch: Partial<TestCase>) => {
      const arr = (content[key] ?? []).slice();
      arr[i] = { ...arr[i], ...patch };
      set(key, arr);
    },
    remove: (i: number) => set(key, (content[key] ?? []).filter((_, idx) => idx !== i)),
    add: () => set(key, [...(content[key] ?? []), { input: '', expected: '' }]),
  });

  const examples = content.examples ?? [];
  const updateExample = (i: number, patch: Partial<Example>) => {
    const next = examples.slice();
    next[i] = { ...next[i], ...patch };
    set('examples', next);
  };
  const removeExample = (i: number) =>
    set('examples', examples.filter((_, idx) => idx !== i));
  const addExample = () =>
    set('examples', [...examples, { input: '', output: '', explanation: '' }]);

  const renderTestList = (
    key: 'publicTestCases' | 'hiddenTestCases',
    label: string,
    isHidden = false,
  ) => {
    const list = updateTestList(key);
    return (
      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
          {label}
          {isHidden && <HrOnlyBadge label="never shown to candidate" />}
        </Label>
        {list.items.map((t, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-1.5 items-start">
            <Textarea
              rows={2}
              value={t.input}
              onChange={(e) => list.update(i, { input: e.target.value })}
              placeholder="Input"
              className="text-[11px] font-mono"
            />
            <Textarea
              rows={2}
              value={t.expected}
              onChange={(e) => list.update(i, { expected: e.target.value })}
              placeholder="Expected output"
              className="text-[11px] font-mono"
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => list.remove(i)}
              aria-label="Remove test case"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
        <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]" onClick={list.add}>
          <Plus className="h-3 w-3 mr-1" /> Add test case
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Title</Label>
          <Input
            value={content.title ?? ''}
            onChange={(e) => set('title', e.target.value)}
            className="h-7 text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Language</Label>
          <Input
            value={content.language ?? ''}
            onChange={(e) => set('language', e.target.value)}
            placeholder="e.g. python, typescript"
            className="h-7 text-[11px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Time limit (s)</Label>
          <Input
            type="number"
            min={0}
            value={content.timeLimitSeconds ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              set('timeLimitSeconds', v === '' ? undefined : Number(v));
            }}
            className="h-7 text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Memory (MB)</Label>
          <Input
            type="number"
            min={0}
            value={content.memoryLimitMb ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              set('memoryLimitMb', v === '' ? undefined : Number(v));
            }}
            className="h-7 text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Expected complexity</Label>
          <Input
            value={content.expectedTimeComplexity ?? ''}
            onChange={(e) => set('expectedTimeComplexity', e.target.value)}
            placeholder="e.g. O(n log n)"
            className="h-7 text-[11px]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Problem statement</Label>
        <Textarea
          rows={4}
          value={content.problemStatement ?? ''}
          onChange={(e) => set('problemStatement', e.target.value)}
          className="text-[11px]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Input format</Label>
          <Textarea
            rows={2}
            value={content.inputFormat ?? ''}
            onChange={(e) => set('inputFormat', e.target.value)}
            className="text-[11px]"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Output format</Label>
          <Textarea
            rows={2}
            value={content.outputFormat ?? ''}
            onChange={(e) => set('outputFormat', e.target.value)}
            className="text-[11px]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Constraints</Label>
        <StringListEditor
          values={content.constraints ?? []}
          onChange={(v) => set('constraints', v)}
          placeholder="e.g. 1 ≤ n ≤ 10^5"
          addLabel="Add constraint"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] text-muted-foreground">Examples (shown to candidate)</Label>
        {examples.map((ex, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1.5 items-start">
            <Textarea
              rows={2}
              value={ex.input}
              onChange={(e) => updateExample(i, { input: e.target.value })}
              placeholder="Input"
              className="text-[11px] font-mono"
            />
            <Textarea
              rows={2}
              value={ex.output}
              onChange={(e) => updateExample(i, { output: e.target.value })}
              placeholder="Output"
              className="text-[11px] font-mono"
            />
            <Textarea
              rows={2}
              value={ex.explanation ?? ''}
              onChange={(e) => updateExample(i, { explanation: e.target.value })}
              placeholder="Explanation (optional)"
              className="text-[11px]"
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => removeExample(i)}
              aria-label="Remove example"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
        <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]" onClick={addExample}>
          <Plus className="h-3 w-3 mr-1" /> Add example
        </Button>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Starter code</Label>
        <Textarea
          rows={5}
          value={content.starterCode ?? ''}
          onChange={(e) => set('starterCode', e.target.value)}
          className="text-[11px] font-mono"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {renderTestList('publicTestCases', 'Public test cases')}
        {renderTestList('hiddenTestCases', 'Hidden test cases', true)}
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
          Edge cases the reviewer checks <HrOnlyBadge />
        </Label>
        <StringListEditor
          values={content.edgeCases ?? []}
          onChange={(v) => set('edgeCases', v)}
          placeholder="e.g. empty input, max size, negative numbers"
          addLabel="Add edge case"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Allowed libraries</Label>
        <StringListEditor
          values={content.allowedLibraries ?? []}
          onChange={(v) => set('allowedLibraries', v)}
          placeholder="e.g. numpy"
          addLabel="Add library"
        />
      </div>
    </div>
  );
}
