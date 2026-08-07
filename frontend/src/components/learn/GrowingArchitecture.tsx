import { useMemo, useState } from 'react';
import { Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { MermaidDiagram } from '@/components/diagrams/MermaidDiagram';
import { useChatStore } from '@/store/chat.store';

/**
 * In adventure mode the tutor reveals the architecture diagram incrementally,
 * one component at a time. This is the "show me the whole thing" escape hatch:
 * it pulls the most complete Mermaid diagram emitted so far and renders it full
 * size in a dialog — for learners (often experienced ones) who want to orient.
 */
function extractLatestMermaid(
  messages: { role: string; content?: string | null }[],
): string | null {
  let latest: string | null = null;
  for (const m of messages) {
    if (m.role !== 'ASSISTANT' || !m.content) continue;
    for (const match of m.content.matchAll(/```mermaid\s*([\s\S]*?)```/g)) {
      const code = match[1]?.trim();
      if (code) latest = code;
    }
  }
  return latest;
}

export function GrowingArchitecture() {
  const messages = useChatStore((s) => s.messages);
  const [open, setOpen] = useState(false);
  const diagram = useMemo(() => extractLatestMermaid(messages), [messages]);

  if (!diagram) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1 px-2 text-[10px] text-muted-foreground hover:text-foreground"
        >
          <Network className="h-3 w-3" />
          View architecture
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Your architecture so far</DialogTitle>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-auto">
          <MermaidDiagram code={diagram} title="Architecture" sketchy />
        </div>
      </DialogContent>
    </Dialog>
  );
}
