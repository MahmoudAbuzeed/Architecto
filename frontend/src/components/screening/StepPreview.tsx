import { Component, useState, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import type { BlueprintStep } from '@/services/screening.service';
import { Save, AlertTriangle, FileCode, ListChecks, MessagesSquare, FileText, Wrench, Eye, Pencil } from 'lucide-react';
import { StageEditor } from './editors/StageEditor';
import { HrOnlyBadge } from './editors/HrOnlyBadge';
import type {
  QuizContent, CodingContent, ChatContent, DocumentReviewContent, CustomContent,
  RefactoringContent, SystemDesignContent,
} from './editors/types';
import { cn } from '@/lib/utils';

interface Props {
  step: BlueprintStep;
  onSave: (patch: { generatedContent: unknown }) => Promise<void>;
  /** Active team id — required for the live AI wizard. */
  teamId?: string | null;
  /** Blueprint id — required so the wizard can scope the step under it. */
  blueprintId?: string;
}

type Mode = 'view' | 'edit' | 'json';

/**
 * Type-specific preview + edit for a step's AI-generated content.
 * Three modes: View (HR-friendly preview), Edit (structured form), Advanced JSON (raw payload).
 */
export function StepPreview({ step, onSave, teamId, blueprintId }: Props) {
  const [mode, setMode] = useState<Mode>('view');
  const [draft, setDraft] = useState(() => JSON.stringify(step.generatedContent ?? {}, null, 2));
  const [saving, setSaving] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(JSON.stringify(step.generatedContent ?? {}, null, 2));
    setParseError(null);
  }, [step.id, step.generatedContent]);

  if (!step.generatedContent) {
    return (
      <div className="rounded-md border border-dashed p-3 text-xs text-muted-foreground flex items-center gap-2">
        <AlertTriangle className="h-3.5 w-3.5" />
        No generated content yet. Click <strong>Refine with AI</strong> to generate the candidate-facing task.
      </div>
    );
  }

  async function handleSaveJson() {
    setSaving(true);
    setParseError(null);
    try {
      const parsed = JSON.parse(draft);
      await onSave({ generatedContent: parsed });
      setMode('view');
    } catch (err) {
      setParseError(err instanceof SyntaxError ? `Invalid JSON: ${err.message}` : 'Failed to save');
    } finally { setSaving(false); }
  }

  async function handleSaveForm(patch: { generatedContent: unknown }) {
    await onSave(patch);
    setMode('view');
  }

  return (
    <div className="rounded-md border bg-background">
      <div className="px-3 py-2 border-b">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-medium">
              {iconFor(step.type)}
              <span>Stage content</span>
              <Badge variant="outline" className="text-[10px]">{step.type}</Badge>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Visible to candidate · reviewer-only fields are tagged
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <ModeToggle mode={mode} onChange={setMode} />
            <Button
              size="sm"
              variant="ghost"
              className={cn(
                'h-7 text-[11px] text-muted-foreground hover:text-foreground',
                mode === 'json' && 'text-foreground bg-muted',
              )}
              onClick={() => setMode((m) => (m === 'json' ? 'view' : 'json'))}
            >
              Advanced (JSON)
            </Button>
          </div>
        </div>
      </div>

      <div className="p-3">
        {mode === 'json' && (
          <div className="space-y-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={16}
              className="font-mono text-[11px]"
            />
            {parseError && <p className="text-xs text-destructive">{parseError}</p>}
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setMode('view');
                  setDraft(JSON.stringify(step.generatedContent ?? {}, null, 2));
                }}
              >
                Cancel
              </Button>
              <Button size="sm" disabled={saving} onClick={handleSaveJson}>
                <Save className="h-3 w-3 mr-1" /> {saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </div>
        )}

        {mode === 'edit' && (
          <StageEditor
            step={step}
            onSave={handleSaveForm}
            onCancel={() => setMode('view')}
            teamId={teamId}
            blueprintId={blueprintId}
          />
        )}

        {mode === 'view' && (
          <PreviewErrorBoundary onEditJson={() => setMode('json')}>
            <PreviewBody step={step} />
          </PreviewErrorBoundary>
        )}
      </div>
    </div>
  );
}

/**
 * Renders preview content defensively. If a step's generatedContent is malformed
 * (e.g. AI returned an object where a string was expected), the boundary surfaces
 * a clear inline message and lets the user jump straight to the JSON editor to
 * fix the data — instead of crashing the whole step page.
 */
class PreviewErrorBoundary extends Component<
  { children: ReactNode; onEditJson: () => void },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Swallowed intentionally — surfaced inline below.
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 space-y-2">
          <div className="flex items-start gap-2 text-xs">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 text-destructive shrink-0" />
            <div className="space-y-1">
              <p className="font-medium text-destructive">Cannot render this step's content.</p>
              <p className="text-muted-foreground">
                The saved content doesn't match the expected shape — most likely an
                AI-generated field is an object where a string was expected. Open
                <strong> Advanced (JSON)</strong> to inspect and fix it, or regenerate the step.
              </p>
              <pre className="text-[10px] text-muted-foreground bg-background border rounded p-1.5 mt-1 overflow-x-auto">
                {this.state.error.message}
              </pre>
            </div>
          </div>
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={this.props.onEditJson} className="h-7 text-[11px]">
              Open Advanced (JSON)
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Coerce arbitrary AI-generated values to a renderable string, never throws. */
function safeText(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="inline-flex items-center rounded-md border bg-muted/40 p-0.5 text-[11px]">
      <button
        type="button"
        onClick={() => onChange('view')}
        className={cn(
          'flex items-center gap-1 rounded-sm px-2 py-1 transition-colors',
          mode === 'view'
            ? 'bg-background text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <Eye className="h-3 w-3" /> View
      </button>
      <button
        type="button"
        onClick={() => onChange('edit')}
        className={cn(
          'flex items-center gap-1 rounded-sm px-2 py-1 transition-colors',
          mode === 'edit'
            ? 'bg-background text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <Pencil className="h-3 w-3" /> Edit
      </button>
    </div>
  );
}

function iconFor(type: string) {
  switch (type) {
    case 'CODING': return <FileCode className="h-3.5 w-3.5" />;
    case 'REFACTORING': return <FileCode className="h-3.5 w-3.5" />;
    case 'SYSTEM_DESIGN': return <Wrench className="h-3.5 w-3.5" />;
    case 'QUIZ': return <ListChecks className="h-3.5 w-3.5" />;
    case 'CHAT': return <MessagesSquare className="h-3.5 w-3.5" />;
    case 'DOCUMENT_REVIEW': return <FileText className="h-3.5 w-3.5" />;
    default: return <Wrench className="h-3.5 w-3.5" />;
  }
}

function PreviewBody({ step }: { step: BlueprintStep }) {
  const c = step.generatedContent;
  switch (step.type) {
    case 'QUIZ': return <QuizPreview content={c as QuizContent} />;
    case 'CODING': return <CodingPreview content={c as CodingContent} />;
    case 'REFACTORING': return <RefactoringPreview content={c as RefactoringContent} />;
    case 'SYSTEM_DESIGN': return <SystemDesignPreview content={c as SystemDesignContent} />;
    case 'CHAT': return <ChatPreview content={c as ChatContent} />;
    case 'DOCUMENT_REVIEW': return <DocumentReviewPreview content={c as DocumentReviewContent} />;
    default: return <CustomPreview content={c as CustomContent} />;
  }
}

function QuizPreview({ content }: { content: QuizContent }) {
  return (
    <div className="space-y-3 text-xs">
      {content.instructions && <p className="text-muted-foreground italic">{content.instructions}</p>}
      <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
        {content.questions?.length ?? 0} questions ·
        <span className="inline-flex items-center gap-1">
          passing {content.passingScore ?? '—'}% <HrOnlyBadge />
        </span>
      </p>
      <ol className="space-y-3 list-decimal list-inside">
        {(content.questions ?? []).map((q, i) => (
          <li key={q.id ?? i} className="rounded border p-2">
            <p className="font-medium">{q.text}</p>
            {q.type === 'mcq' && q.options && (
              <ul className="mt-1 ml-4 space-y-0.5">
                {q.options.map((opt, idx) => (
                  <li key={idx} className={`text-[11px] flex items-center gap-1 ${idx === q.correctAnswer ? 'text-emerald-600 font-medium' : ''}`}>
                    {String.fromCharCode(65 + idx)}. {opt}
                    {idx === q.correctAnswer && (
                      <>
                        ✓ <HrOnlyBadge label="correct" />
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {q.type === 'open' && q.modelAnswer && (
              <p className="mt-1 text-[11px] text-muted-foreground flex items-start gap-1">
                <strong>Model answer:</strong> {q.modelAnswer} <HrOnlyBadge />
              </p>
            )}
            {q.expectedKeywords && q.expectedKeywords.length > 0 && (
              <p className="mt-1 text-[11px] text-muted-foreground flex items-start gap-1">
                <strong>Keywords:</strong> {q.expectedKeywords.join(', ')} <HrOnlyBadge />
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function CodingPreview({ content }: { content: CodingContent }) {
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-2 flex-wrap">
        {content.title && <h4 className="font-semibold text-sm">{content.title}</h4>}
        {content.language && <Badge variant="outline" className="text-[10px]">{content.language}</Badge>}
        {content.timeLimitSeconds != null && <Badge variant="outline" className="text-[10px]">⏱ {content.timeLimitSeconds}s</Badge>}
        {content.expectedTimeComplexity && <Badge variant="outline" className="text-[10px]">{content.expectedTimeComplexity}</Badge>}
      </div>
      {content.problemStatement && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Problem</Label>
          <p className="whitespace-pre-wrap text-[11px] mt-0.5">{content.problemStatement}</p>
        </div>
      )}
      {(content.inputFormat || content.outputFormat) && (
        <div className="grid grid-cols-2 gap-2">
          {content.inputFormat && <div><Label className="text-[10px] text-muted-foreground">Input</Label><p className="text-[11px]">{content.inputFormat}</p></div>}
          {content.outputFormat && <div><Label className="text-[10px] text-muted-foreground">Output</Label><p className="text-[11px]">{content.outputFormat}</p></div>}
        </div>
      )}
      {content.constraints && content.constraints.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Constraints</Label>
          <ul className="list-disc list-inside text-[11px]">{content.constraints.map((c, i) => <li key={i}>{safeText(c)}</li>)}</ul>
        </div>
      )}
      {content.examples && content.examples.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Examples</Label>
          <div className="space-y-1">
            {content.examples.map((ex, i) => (
              <pre key={i} className="bg-muted/50 rounded p-2 text-[11px] whitespace-pre-wrap">In:  {safeText(ex.input)}{'\n'}Out: {safeText(ex.output)}{ex.explanation ? `\n→ ${safeText(ex.explanation)}` : ''}</pre>
            ))}
          </div>
        </div>
      )}
      {content.starterCode && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Starter code</Label>
          <pre className="bg-muted/50 rounded p-2 text-[11px] font-mono whitespace-pre-wrap overflow-x-auto">{safeText(content.starterCode)}</pre>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {content.publicTestCases && (
          <div>
            <Label className="text-[10px] text-muted-foreground">Public tests ({content.publicTestCases.length})</Label>
            <pre className="bg-muted/30 rounded p-1.5 text-[10px] font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">{content.publicTestCases.map((t, i) => `${i + 1}: ${safeText(t.input)} → ${safeText(t.expected)}`).join('\n')}</pre>
          </div>
        )}
        {content.hiddenTestCases && (
          <div>
            <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
              Hidden tests ({content.hiddenTestCases.length}) <HrOnlyBadge label="never shown" />
            </Label>
            <pre className="bg-amber-500/5 border border-amber-500/20 rounded p-1.5 text-[10px] font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">{content.hiddenTestCases.map((t, i) => `${i + 1}: ${safeText(t.input)} → ${safeText(t.expected)}`).join('\n')}</pre>
          </div>
        )}
      </div>
      {content.edgeCases && content.edgeCases.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Edge cases the reviewer checks <HrOnlyBadge />
          </Label>
          <p className="text-[11px]">{content.edgeCases.map(safeText).join(' · ')}</p>
        </div>
      )}
    </div>
  );
}

function ChatPreview({ content }: { content: ChatContent }) {
  return (
    <div className="space-y-3 text-xs">
      {content.interviewerPersona && (
        <div>
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Interviewer persona <HrOnlyBadge />
          </Label>
          <p className="text-[11px] italic">{content.interviewerPersona}</p>
        </div>
      )}
      {content.openingPrompt && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Opening message</Label>
          <p className="text-[11px] rounded bg-muted/40 p-2">{content.openingPrompt}</p>
        </div>
      )}
      {content.conversationPlan && content.conversationPlan.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Conversation plan <HrOnlyBadge />
          </Label>
          <ol className="list-decimal list-inside text-[11px] space-y-1">
            {content.conversationPlan.map((c, i) => (
              <li key={i}>
                <strong>{c.topic}</strong> {c.depth && <span className="text-muted-foreground">({c.depth})</span>}
                <ul className="ml-4 list-disc list-inside text-[11px] text-muted-foreground">{c.questions.map((q, j) => <li key={j}>{q}</li>)}</ul>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {content.trapQuestions && content.trapQuestions.length > 0 && (
          <div>
            <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
              Trap questions <HrOnlyBadge />
            </Label>
            <ul className="list-disc list-inside text-[11px]">{content.trapQuestions.map((q, i) => <li key={i}>{q}</li>)}</ul>
          </div>
        )}
        {content.rapidFireQuestions && content.rapidFireQuestions.length > 0 && (
          <div>
            <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
              Rapid-fire <HrOnlyBadge />
            </Label>
            <ul className="list-disc list-inside text-[11px]">{content.rapidFireQuestions.map((q, i) => <li key={i}>{q}</li>)}</ul>
          </div>
        )}
      </div>
      {content.wrapUpPrompt && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Wrap-up</Label>
          <p className="text-[11px] italic">{content.wrapUpPrompt}</p>
        </div>
      )}
    </div>
  );
}

function DocumentReviewPreview({ content }: { content: DocumentReviewContent }) {
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-2 flex-wrap">
        {content.documentTitle && <h4 className="font-semibold text-sm">{content.documentTitle}</h4>}
        {content.documentType && <Badge variant="outline" className="text-[10px]">{content.documentType}</Badge>}
        {content.submissionFormat && <Badge variant="outline" className="text-[10px]">{content.submissionFormat}</Badge>}
      </div>
      {content.reviewPrompt && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Review prompt</Label>
          <p className="text-[11px] italic">{content.reviewPrompt}</p>
        </div>
      )}
      {content.documentMarkdown && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Document the candidate reviews</Label>
          <pre className="bg-muted/40 rounded p-2 text-[11px] whitespace-pre-wrap max-h-48 overflow-y-auto">{content.documentMarkdown}</pre>
        </div>
      )}
      {content.expectedFindings && content.expectedFindings.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Embedded issues <HrOnlyBadge />
          </Label>
          <ul className="list-disc list-inside text-[11px] bg-amber-500/5 border border-amber-500/20 rounded p-2">
            {content.expectedFindings.map((f) => (
              <li key={f.id}>
                <Badge variant="outline" className="text-[9px] mr-1">{f.severity}</Badge>
                <span className="text-muted-foreground">[{f.category}]</span> {f.summary}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function RefactoringPreview({ content }: { content: RefactoringContent }) {
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-2 flex-wrap">
        {content.title && <h4 className="font-semibold text-sm">{content.title}</h4>}
        {content.language && <Badge variant="outline" className="text-[10px]">{content.language}</Badge>}
        {content.timeLimitSeconds != null && <Badge variant="outline" className="text-[10px]">⏱ {content.timeLimitSeconds}s</Badge>}
      </div>
      {content.scenario && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Scenario</Label>
          <p className="whitespace-pre-wrap text-[11px] mt-0.5">{content.scenario}</p>
        </div>
      )}
      {content.startingCode && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Starting code (smelly)</Label>
          <pre className="bg-muted/50 rounded p-2 text-[11px] font-mono whitespace-pre-wrap overflow-x-auto max-h-64">{content.startingCode}</pre>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {content.smells && content.smells.length > 0 && (
          <div>
            <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
              Embedded smells <HrOnlyBadge />
            </Label>
            <ul className="list-disc list-inside text-[11px]">{content.smells.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        )}
        {content.refactorGoals && content.refactorGoals.length > 0 && (
          <div>
            <Label className="text-[10px] text-muted-foreground">Refactor goals</Label>
            <ul className="list-disc list-inside text-[11px]">{content.refactorGoals.map((g, i) => <li key={i}>{g}</li>)}</ul>
          </div>
        )}
      </div>
      {content.behaviorMustPreserve && content.behaviorMustPreserve.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Behavior to preserve</Label>
          <ul className="list-disc list-inside text-[11px]">{content.behaviorMustPreserve.map((b, i) => <li key={i}>{b}</li>)}</ul>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {content.publicTestCases && (
          <div>
            <Label className="text-[10px] text-muted-foreground">Public tests ({content.publicTestCases.length})</Label>
            <pre className="bg-muted/30 rounded p-1.5 text-[10px] font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">{content.publicTestCases.map((t, i) => `${i + 1}: ${t.input} → ${t.expected}`).join('\n')}</pre>
          </div>
        )}
        {content.hiddenTestCases && (
          <div>
            <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
              Hidden tests ({content.hiddenTestCases.length}) <HrOnlyBadge label="never shown" />
            </Label>
            <pre className="bg-amber-500/5 border border-amber-500/20 rounded p-1.5 text-[10px] font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">{content.hiddenTestCases.map((t, i) => `${i + 1}: ${t.input} → ${t.expected}`).join('\n')}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

function SystemDesignPreview({ content }: { content: SystemDesignContent }) {
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-2 flex-wrap">
        {content.title && <h4 className="font-semibold text-sm">{content.title}</h4>}
        {content.expectedDurationMinutes != null && <Badge variant="outline" className="text-[10px]">⏱ {content.expectedDurationMinutes}m</Badge>}
      </div>
      {content.scenario && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Scenario</Label>
          <p className="whitespace-pre-wrap text-[11px] mt-0.5">{content.scenario}</p>
        </div>
      )}
      {content.scaleHints && content.scaleHints.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Scale hints</Label>
          <ul className="list-disc list-inside text-[11px]">{content.scaleHints.map((h, i) => <li key={i}>{h}</li>)}</ul>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        {content.functionalRequirements && content.functionalRequirements.length > 0 && (
          <div>
            <Label className="text-[10px] text-muted-foreground">Functional</Label>
            <ul className="list-disc list-inside text-[11px]">{content.functionalRequirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </div>
        )}
        {content.nonFunctionalRequirements && content.nonFunctionalRequirements.length > 0 && (
          <div>
            <Label className="text-[10px] text-muted-foreground">Non-functional</Label>
            <ul className="list-disc list-inside text-[11px]">{content.nonFunctionalRequirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </div>
        )}
      </div>
      {content.mustCover && content.mustCover.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Must cover</Label>
          <div className="flex flex-wrap gap-1">
            {content.mustCover.map((m, i) => <Badge key={i} variant="outline" className="text-[10px]">{m}</Badge>)}
          </div>
        </div>
      )}
      {content.outOfScope && content.outOfScope.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Out of scope</Label>
          <p className="text-[11px]">{content.outOfScope.join(' · ')}</p>
        </div>
      )}
      {content.referenceArchitectureNotes && (
        <div>
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Reference architecture notes <HrOnlyBadge label="never shown to candidate" />
          </Label>
          <pre className="bg-amber-500/5 border border-amber-500/20 rounded p-2 text-[11px] whitespace-pre-wrap max-h-48 overflow-y-auto">{content.referenceArchitectureNotes}</pre>
        </div>
      )}
    </div>
  );
}

function CustomPreview({ content }: { content: CustomContent }) {
  return (
    <div className="space-y-3 text-xs">
      {content.instructions && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Instructions</Label>
          <p className="text-[11px]">{content.instructions}</p>
        </div>
      )}
      {content.prompts && content.prompts.length > 0 && (
        <div>
          <Label className="text-[10px] text-muted-foreground">Prompts</Label>
          <ol className="list-decimal list-inside text-[11px]">{content.prompts.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </div>
      )}
      {content.deliverableFormat && (
        <p className="text-[11px]"><strong>Deliverable:</strong> {content.deliverableFormat}</p>
      )}
      {content.rubricVisibleToCandidate && (
        <p className="text-[11px] text-muted-foreground italic">{content.rubricVisibleToCandidate}</p>
      )}
    </div>
  );
}
