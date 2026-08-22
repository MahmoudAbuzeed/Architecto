import { useState, useCallback } from 'react';
import { useChatStore } from '@/store/chat.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, CheckCircle, ChevronRight, ChevronLeft, ArrowRight, ArrowLeft, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getLanguageByCode } from '@/lib/languages';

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
  title?: string;
  subtitle?: string;
  phase?: 'vibe-check' | 'technical' | string;
  questions: DiscoveryQuestion[];
}

// ─── Parser ─────────────────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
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
  readOnly?: boolean;
  onSendOverride?: (content: string) => void;
}

export function DiscoveryQuestionnaire({ data, readOnly, onSendOverride }: DiscoveryQuestionnaireProps) {
  const sendMessage = useChatStore((state) => state.sendMessage);
  const isStreaming = useChatStore((state) => state.isStreaming);
  const lang = useChatStore((state) => state.currentSession?.language);

  // In RTL languages (Arabic dialects) the wrapper's dir="auto" mirrors the
  // layout, so forward icons must point left and backward icons right.
  const isRtl = lang ? getLanguageByCode(lang).dir === 'rtl' : false;
  const ForwardChevron = isRtl ? ChevronLeft : ChevronRight;
  const BackwardChevron = isRtl ? ChevronRight : ChevronLeft;
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, string | string[]>>({});
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [customExpanded, setCustomExpanded] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(readOnly ?? false);

  const totalSteps = data.questions.length;
  const currentQuestion = data.questions[currentStep];
  const isLastStep = currentStep === totalSteps - 1;

  const handleSelect = useCallback((questionId: string, value: string, allowMultiple?: boolean) => {
    if (submitted) return;
    setSelections((prev) => {
      if (allowMultiple) {
        const current = (prev[questionId] as string[] | undefined) ?? [];
        // "architect_decides" is mutually exclusive — selecting it clears all others, and selecting anything else clears it
        if (value === 'architect_decides') {
          // Toggle: if already selected, deselect; otherwise select ONLY this
          return current.includes(value)
            ? { ...prev, [questionId]: [] }
            : { ...prev, [questionId]: [value] };
        }
        // Selecting a normal option — remove "architect_decides" if present
        const withoutArchitect = current.filter((v) => v !== 'architect_decides');
        if (current.includes(value)) {
          return { ...prev, [questionId]: withoutArchitect.filter((v) => v !== value) };
        }
        return { ...prev, [questionId]: [...withoutArchitect, value] };
      }
      if (prev[questionId] === value) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return { ...prev, [questionId]: value };
    });
  }, [submitted]);

  const isSelected = (questionId: string, value: string) => {
    const sel = selections[questionId];
    if (Array.isArray(sel)) return sel.includes(value);
    return sel === value;
  };

  const isCurrentAnswered = () => {
    const q = currentQuestion;
    return !!(selections[q.id] || customInputs[q.id]?.trim());
  };

  const answeredIds = new Set([
    ...Object.keys(selections),
    ...Object.entries(customInputs).filter(([, v]) => v.trim()).map(([k]) => k),
  ]);
  const answeredCount = answeredIds.size;

  const handleSubmit = () => {
    if (submitted) return;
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

  // ─── Read-only summary (after submission) ─────────────────────────
  if (submitted) {
    return (
      <div className="my-4 space-y-3">
        {data.questions.map((q, qIdx) => {
          const sel = selections[q.id];
          const custom = customInputs[q.id]?.trim();
          const hasAnswer = !!(sel || custom);
          return (
            <div key={q.id} className="flex items-start gap-2 opacity-70">
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[9px] font-bold text-primary">{qIdx + 1}</span>
              </div>
              <div className="text-xs">
                <span className="text-muted-foreground">{q.question}</span>
                {hasAnswer && (
                  <span className="ml-1 font-medium text-primary">
                    {Array.isArray(sel)
                      ? sel.map((v) => q.options.find((o) => o.value === v)?.label ?? v).join(', ')
                      : sel
                        ? (q.options.find((o) => o.value === sel)?.label ?? sel)
                        : ''}
                    {custom ? (sel ? `, ${custom}` : custom) : ''}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ─── Step-by-step interactive view ────────────────────────────────
  const isCustomOpen = customExpanded[currentQuestion.id] ?? false;
  const progressPercent = ((currentStep + 1) / totalSteps) * 100;

  // const isVibeCheck = data.phase === 'vibe-check';
  const isChallenge = data.phase === 'challenge' || data.phase === 'challenge-followup';
  const isArchitectContext = data.phase === 'architect-context';

  return (
    <div dir="auto" className="my-4">
      {/* Phase title */}
      {data.title && (
        <div className="mb-3">
          <p className="text-sm font-bold text-foreground">{data.title}</p>
          {data.subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{data.subtitle}</p>
          )}
        </div>
      )}

      {/* Progress header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">
            Question {currentStep + 1} of {totalSteps}
          </span>
          <span className="text-xs text-muted-foreground">
            {answeredCount} answered
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-muted/80 overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {/* Step indicators */}
        <div className="flex gap-1 mt-2">
          {data.questions.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => setCurrentStep(idx)}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                idx === currentStep
                  ? 'bg-primary'
                  : answeredIds.has(q.id)
                    ? 'bg-primary/40'
                    : 'bg-muted',
              )}
            />
          ))}
        </div>
      </div>

      {/* Current question */}
      <div className="space-y-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{currentQuestion.question}</p>
          {currentQuestion.hint && (
            <p className="text-xs text-muted-foreground mt-0.5">{currentQuestion.hint}</p>
          )}
          {currentQuestion.allowMultiple && (
            <p className="text-[10px] text-primary/70 font-medium mt-0.5">Select all that apply</p>
          )}
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {currentQuestion.options.map((opt) => {
            const selected = isSelected(currentQuestion.id, opt.value);
            return (
              <button
                key={opt.value}
                onClick={() => handleSelect(currentQuestion.id, opt.value, currentQuestion.allowMultiple)}
                className={cn(
                  'flex items-start gap-2.5 text-left px-3 py-2.5 rounded-lg border transition-all text-sm',
                  selected
                    ? 'bg-primary/10 border-primary ring-1 ring-primary/20 text-foreground shadow-sm'
                    : 'bg-card border-border hover:border-primary/40 hover:bg-primary/5 cursor-pointer',
                )}
              >
                <div
                  className={cn(
                    'w-4 h-4 shrink-0 mt-0.5 rounded border flex items-center justify-center transition-colors',
                    currentQuestion.allowMultiple ? 'rounded' : 'rounded-full',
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

          {/* Custom input toggle */}
          <button
            onClick={() =>
              setCustomExpanded((prev) => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }))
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
                value={customInputs[currentQuestion.id] || ''}
                onChange={(e) =>
                  setCustomInputs((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
                }
                className="text-xs h-9"
              />
            </div>
          )}
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between mt-5 pt-3 border-t">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="gap-1"
        >
          <BackwardChevron className="h-3.5 w-3.5" />
          Back
        </Button>

        {isLastStep ? (
          <Button
            onClick={handleSubmit}
            disabled={answeredCount === 0 || isStreaming}
            className="gap-2"
            size="sm"
          >
            {isChallenge ? (
              <>
                <CheckCircle className="h-3.5 w-3.5" />
                Confirm & Generate
                <ForwardChevron className="h-3.5 w-3.5" />
              </>
            ) : isArchitectContext ? (
              <>
                <CheckCircle className="h-3.5 w-3.5" />
                Let's Go
                <ForwardArrow className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Next
                <ForwardArrow className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={() => setCurrentStep((s) => Math.min(totalSteps - 1, s + 1))}
            disabled={!isCurrentAnswered()}
            className="gap-1"
          >
            Next
            <ForwardChevron className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
