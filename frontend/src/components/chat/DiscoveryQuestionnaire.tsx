import { useState } from 'react';
import { useChatStore } from '@/store/chat.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Check, ChevronRight, Sparkles, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ──────────────────────────────────────────────────────────

interface DiscoveryOption {
  label: string;
  description?: string;
  value: string;
}

interface DiscoveryQuestion {
  id: string;
  question: string;
  hint?: string;
  options: DiscoveryOption[];
  allowMultiple?: boolean;
  allowCustom?: boolean;
}

interface DiscoveryData {
  questions: DiscoveryQuestion[];
}

// ─── Parser ─────────────────────────────────────────────────────────

export function parseDiscoveryBlock(raw: string): DiscoveryData | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
      return parsed as DiscoveryData;
    }
  } catch {
    // Not valid JSON
  }
  return null;
}

// ─── Component ──────────────────────────────────────────────────────

interface DiscoveryQuestionnaireProps {
  data: DiscoveryData;
  /** If true, the user already submitted — show read-only state */
  readOnly?: boolean;
  /** Override sendMessage (e.g. for interview mode whiteboard capture) */
  onSendOverride?: (content: string) => void;
}

export function DiscoveryQuestionnaire({ data, readOnly, onSendOverride }: DiscoveryQuestionnaireProps) {
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isStreaming = useChatStore((s) => s.isStreaming);

  const [selections, setSelections] = useState<Record<string, string | string[]>>({});
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [customExpanded, setCustomExpanded] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(readOnly ?? false);

  const handleSelect = (questionId: string, value: string, allowMultiple?: boolean) => {
    if (submitted) return;
    setSelections((prev) => {
      if (allowMultiple) {
        const current = (prev[questionId] as string[] | undefined) ?? [];
        if (current.includes(value)) {
          return { ...prev, [questionId]: current.filter((v) => v !== value) };
        }
        return { ...prev, [questionId]: [...current, value] };
      }
      // Single select — toggle off if already selected
      if (prev[questionId] === value) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return { ...prev, [questionId]: value };
    });
  };

  const isSelected = (questionId: string, value: string) => {
    const sel = selections[questionId];
    if (Array.isArray(sel)) return sel.includes(value);
    return sel === value;
  };

  const answeredIds = new Set([
    ...Object.keys(selections),
    ...Object.entries(customInputs).filter(([, v]) => v.trim()).map(([k]) => k),
  ]);
  const answeredCount = answeredIds.size;
  const totalCount = data.questions.length;

  const handleSubmit = () => {
    if (submitted) return;

    // Build a human-readable answer string
    const parts: string[] = [];
    for (const q of data.questions) {
      const sel = selections[q.id];
      const custom = customInputs[q.id]?.trim();

      if (sel || custom) {
        const values: string[] = [];
        if (Array.isArray(sel)) {
          sel.forEach((v) => {
            const opt = q.options.find((o) => o.value === v);
            values.push(opt?.label ?? v);
          });
        } else if (sel) {
          const opt = q.options.find((o) => o.value === sel);
          values.push(opt?.label ?? sel);
        }
        if (custom) values.push(custom);

        parts.push(`**${q.question}** ${values.join(', ')}`);
      }
    }

    const message = `Here are my selections:\n\n${parts.join('\n')}`;
    setSubmitted(true);

    if (onSendOverride) {
      onSendOverride(message);
    } else {
      sendMessage(message);
    }
  };

  return (
    <div className="my-4 space-y-4">
      {data.questions.map((q, qIdx) => {
        const isCustomOpen = customExpanded[q.id] ?? false;
        return (
          <div key={q.id} className="space-y-2">
            {/* Question header */}
            <div className="flex items-start gap-2">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                {qIdx + 1}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{q.question}</p>
                {q.hint && (
                  <p className="text-xs text-muted-foreground mt-0.5">{q.hint}</p>
                )}
                {q.allowMultiple && (
                  <p className="text-[10px] text-primary/70 font-medium mt-0.5">Select all that apply</p>
                )}
              </div>
            </div>

            {/* Options grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 ml-8">
              {q.options.map((opt) => {
                const selected = isSelected(q.id, opt.value);
                return (
                  <button
                    key={opt.value}
                    disabled={submitted}
                    onClick={() => handleSelect(q.id, opt.value, q.allowMultiple)}
                    className={cn(
                      'flex items-start gap-2.5 text-left px-3 py-2.5 rounded-lg border transition-all text-sm',
                      submitted && selected
                        ? 'bg-primary/10 border-primary/40 text-foreground'
                        : submitted
                          ? 'opacity-40 border-border bg-background cursor-default'
                          : selected
                            ? 'bg-primary/10 border-primary ring-1 ring-primary/20 text-foreground shadow-sm'
                            : 'bg-card border-border hover:border-primary/40 hover:bg-primary/5 cursor-pointer',
                    )}
                  >
                    <div
                      className={cn(
                        'w-4 h-4 shrink-0 mt-0.5 rounded border flex items-center justify-center transition-colors',
                        q.allowMultiple ? 'rounded' : 'rounded-full',
                        selected
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'border-muted-foreground/30',
                      )}
                    >
                      {selected && <Check className="h-2.5 w-2.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs leading-tight">{opt.label}</p>
                      {opt.description && (
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                          {opt.description}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* "Something else" toggle + custom input — always shown */}
              {!submitted && (
                <>
                  <button
                    onClick={() =>
                      setCustomExpanded((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className={cn(
                      'flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg border transition-all text-sm',
                      isCustomOpen
                        ? 'bg-violet-500/10 border-violet-500/40 text-foreground'
                        : 'bg-card border-dashed border-border hover:border-violet-500/40 hover:bg-violet-500/5 cursor-pointer',
                    )}
                  >
                    <PenLine className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    <p className="font-medium text-xs leading-tight text-violet-600 dark:text-violet-400">Something else</p>
                  </button>
                  {isCustomOpen && (
                    <div className="col-span-full">
                      <Input
                        autoFocus
                        placeholder="Type your own answer..."
                        value={customInputs[q.id] || ''}
                        onChange={(e) =>
                          setCustomInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        className="text-xs h-9"
                      />
                    </div>
                  )}
                </>
              )}
              {submitted && customInputs[q.id]?.trim() && (
                <div className="col-span-full flex items-center gap-2 px-3 py-2 rounded-lg border bg-primary/10 border-primary/40 text-xs">
                  <PenLine className="w-3 h-3 text-primary shrink-0" />
                  <span className="font-medium">{customInputs[q.id]}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Submit button */}
      {!submitted && (
        <div className="flex items-center justify-between ml-8 pt-2">
          <p className="text-xs text-muted-foreground">
            {answeredCount}/{totalCount} answered
          </p>
          <Button
            onClick={handleSubmit}
            disabled={answeredCount === 0 || isStreaming}
            className="gap-2"
            size="sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Generate Architecture
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}

      {/* Submitted state */}
      {submitted && !readOnly && (
        <div className="ml-8 flex items-center gap-2 text-xs text-primary font-medium py-1">
          <Send className="h-3 w-3" />
          Selections submitted — generating your architecture...
        </div>
      )}
    </div>
  );
}
