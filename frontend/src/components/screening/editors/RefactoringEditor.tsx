import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { HrOnlyBadge } from './HrOnlyBadge';
import { StringListEditor } from './StringListEditor';
import type { RefactoringContent } from './types';

interface Props {
  content: RefactoringContent;
  onChange: (next: RefactoringContent) => void;
}

type TestCase = { input: string; expected: string };

export function RefactoringEditor({ content, onChange }: Props) {
  const set = <K extends keyof RefactoringContent>(key: K, value: RefactoringContent[K]) =>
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
            placeholder="e.g. typescript, python"
            className="h-7 text-[11px]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Scenario / context</Label>
        <Textarea
          rows={3}
          value={content.scenario ?? ''}
          onChange={(e) => set('scenario', e.target.value)}
          placeholder="One paragraph: what does this code do, where does it live in a real codebase?"
          className="text-[11px]"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Starting code (smelly but working)</Label>
        <Textarea
          rows={12}
          value={content.startingCode ?? ''}
          onChange={(e) => set('startingCode', e.target.value)}
          placeholder="Paste working code that intentionally contains the smells listed below."
          className="text-[11px] font-mono"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Code smells embedded <HrOnlyBadge />
          </Label>
          <StringListEditor
            values={content.smells ?? []}
            onChange={(v) => set('smells', v)}
            placeholder="e.g. duplicated branching in handleX/handleY"
            addLabel="Add smell"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Refactor goals (shown to candidate)</Label>
          <StringListEditor
            values={content.refactorGoals ?? []}
            onChange={(v) => set('refactorGoals', v)}
            placeholder="e.g. remove duplication, extract validation"
            addLabel="Add goal"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Behavior that must NOT change</Label>
        <StringListEditor
          values={content.behaviorMustPreserve ?? []}
          onChange={(v) => set('behaviorMustPreserve', v)}
          placeholder="e.g. handles null user gracefully, returns same JSON shape"
          addLabel="Add invariant"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Constraints</Label>
        <StringListEditor
          values={content.constraints ?? []}
          onChange={(v) => set('constraints', v)}
          placeholder="e.g. no new dependencies, single file only"
          addLabel="Add constraint"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {renderTestList('publicTestCases', 'Public test cases')}
        {renderTestList('hiddenTestCases', 'Hidden test cases', true)}
      </div>

      <div className="grid grid-cols-2 gap-3">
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
      </div>
    </div>
  );
}
