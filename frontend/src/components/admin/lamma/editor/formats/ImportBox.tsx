import { useState } from 'react';
import { ClipboardPaste, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/lib/toast';
import { lammaQuizService } from '@/services/lamma/quiz.service';
import { useEditor } from '../editor-context';
import { appendItems } from '../doc-ops';

/**
 * Pasted lines ("question - answer", tab or CSV with a header row) become
 * questions through Lamma's own import parser.
 */
export function ImportBox({ format }: { format: 'CLASSIC' | 'MULTIPLE_CHOICE' }) {
  const { update, readOnly } = useEditor();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  if (readOnly) return null;

  const run = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      const parsed = await lammaQuizService.parseImport({ text });
      if (!parsed.items.length) {
        toast.error('No questions found in that text.');
        return;
      }
      const imported = await lammaQuizService.importDocument({ items: parsed.items, format });
      if (!imported.items.length) {
        toast.error(
          format === 'MULTIPLE_CHOICE'
            ? 'No line had at least two choices.'
            : 'No questions found in that text.',
        );
        return;
      }
      update((d) => appendItems(d, imported));
      toast.success(`${imported.items.length} questions added`);
      setText('');
      setOpen(false);
    } catch {
      // the client already showed why
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
        <ClipboardPaste className="h-3.5 w-3.5" /> Paste a list
      </Button>
    );
  }
  return (
    <div className="space-y-2 rounded-md border border-border p-3">
      <p className="text-xs text-muted-foreground">
        {format === 'MULTIPLE_CHOICE'
          ? 'One question per line with its choices, or a CSV with question, choices and the right one.'
          : 'One question per line: "question - answer", a tab between them, or a CSV with a header row.'}
      </p>
      <Textarea dir="auto" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex gap-2">
        <Button type="button" size="sm" onClick={() => void run()} disabled={busy || !text.trim()}>
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Add these questions
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
