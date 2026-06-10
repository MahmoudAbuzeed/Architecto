import { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { chatService, type ReferenceArchitectureResponse } from '@/services/chat.service';
import { useChatStore } from '@/store/chat.store';
import { log } from '@/lib/log';

interface ReferenceArchitecturePanelProps {
  sessionId?: string;
}

const REVISE_PROMPT =
  "I've compared my design against the reference architecture for this challenge. " +
  'Revise my design to close the gaps: address any unmet rubric requirements and the ' +
  'weak areas from my last score, briefly explain what you changed and why, then output ' +
  'the complete updated design as a single ```json code block.';

/**
 * Shows the canonical "how the best do it" solution for designs launched from a
 * practice challenge, so the learner can compare their own design against it.
 * Renders nothing when the session isn't tied to a challenge.
 */
export function ReferenceArchitecturePanel({ sessionId }: ReferenceArchitecturePanelProps) {
  const [data, setData] = useState<ReferenceArchitectureResponse | null>(null);
  const [open, setOpen] = useState(false);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const currentSession = useChatStore((s) => s.currentSession);
  // Only offer the one-click revise when the chat belongs to this session.
  const canRevise = !!currentSession && currentSession.id === sessionId;

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    chatService
      .getReferenceArchitecture(sessionId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e) => log.error('Failed to load reference architecture', e));
    return () => {
      active = false;
    };
  }, [sessionId]);

  if (!data) return null;
  const { summary, keyDecisions, pitfalls } = data.referenceArchitecture;

  return (
    <div className="mt-4 rounded-xl border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <BookOpen className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Compare to a reference architecture</p>
          <p className="text-xs text-muted-foreground">How a strong solution approaches this challenge</p>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {open && (
        <div className="space-y-4 border-t px-4 py-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Key decisions
            </p>
            <ul className="space-y-1.5">
              {keyDecisions.map((d) => (
                <li key={d} className="flex items-start gap-2 text-xs leading-relaxed">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Common pitfalls
            </p>
            <ul className="space-y-1.5">
              {pitfalls.map((p) => (
                <li key={p} className="flex items-start gap-2 text-xs leading-relaxed">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-500" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Close the inner loop: seen the gap → revise → re-score → see the delta */}
          {canRevise && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
              <p className="text-xs font-medium mb-0.5">Seen the gap? Close it.</p>
              <p className="text-[11px] text-muted-foreground mb-2.5">
                Have the AI revise your design against the rubric, then re-score
                to see how much you improved.
              </p>
              <Button
                size="sm"
                disabled={isStreaming}
                onClick={() => sendMessage(REVISE_PROMPT)}
                className="h-7 text-xs"
              >
                <Wand2 className="h-3.5 w-3.5 mr-1" />
                Revise my design with AI
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
