import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Save, Sparkles, Undo2, Loader2, MessageCircle, Wand2 } from 'lucide-react';
import type { BlueprintStep } from '@/services/screening.service';
import { QuizEditor } from './QuizEditor';
import { CodingEditor } from './CodingEditor';
import { ChatEditor } from './ChatEditor';
import { DocumentReviewEditor } from './DocumentReviewEditor';
import { CustomEditor } from './CustomEditor';
import { RefactoringEditor } from './RefactoringEditor';
import { SystemDesignEditor } from './SystemDesignEditor';
import { StepWizardChat, type WizardStreamFn } from './StepWizardChat';
import type {
  QuizContent, CodingContent, ChatContent, DocumentReviewContent, CustomContent,
  RefactoringContent, SystemDesignContent,
} from './types';
import { cn } from '@/lib/utils';
import { useAiWizard } from '@/components/screening/wizard/useAiWizard';
import { AiWizardSheet } from '@/components/screening/wizard/AiWizardSheet';
import { WizardLauncher } from '@/components/screening/wizard/WizardLauncher';
import { DraftFieldRing } from '@/components/screening/wizard/DraftPill';
import { targetForStepType } from '@/components/screening/wizard/wizardTypes';

interface Props {
  step: BlueprintStep;
  onSave: (patch: { generatedContent: unknown }) => Promise<void>;
  onCancel: () => void;
  /**
   * Optional: when supplied, renders an "Ask AI to edit this step" textbox above the
   * structured editor. The closure already knows blueprintId/teamId; it returns the
   * patched generatedContent which we slot into the draft (no auto-save).
   */
  onAiEdit?: (instruction: string) => Promise<{ generatedContent: unknown }>;
  /**
   * Optional: when supplied, enables the Chat tab in the AI box — a multi-turn
   * "servant" wizard that proposes one-line instructions the user can apply.
   * Apply still goes through onAiEdit, so undo / save flow is unchanged.
   */
  onWizardStream?: WizardStreamFn;
  /** Active team id — required for the live AI wizard sheet. */
  teamId?: string | null;
  /** Blueprint id — required to scope the wizard to this step's parent. */
  blueprintId?: string;
}

export function StageEditor({ step, onSave, onCancel, onAiEdit, onWizardStream, teamId, blueprintId }: Props) {
  const [draft, setDraft] = useState<unknown>(() => step.generatedContent ?? {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One-step undo for the most recent AI edit. Lets the user recover from a bad
  // instruction without losing manual edits made before they invoked the AI.
  const [prevDraft, setPrevDraft] = useState<unknown | null>(null);

  // Tab state for the AI box: one-shot edit vs multi-turn chat wizard.
  const [aiMode, setAiMode] = useState<'one-shot' | 'chat'>('one-shot');
  const [wizardApplying, setWizardApplying] = useState(false);

  // Live AI wizard — streams JSON-Patch ops directly into `draft`. Available
  // whenever we know which team + blueprint we're editing under.
  const wizard = useAiWizard<unknown>({
    teamId,
    targetType: targetForStepType(step.type),
    targetId: blueprintId ? `${blueprintId}:${step.id}` : step.id,
    currentValue: draft,
    onDraftChange: setDraft,
  });

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await onSave({ generatedContent: draft });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  function applyAiPatch(next: unknown) {
    setPrevDraft(draft);
    setDraft(next);
  }

  function undoAiEdit() {
    if (prevDraft === null) return;
    setDraft(prevDraft);
    setPrevDraft(null);
  }

  function renderEditor() {
    switch (step.type) {
      case 'QUIZ':
        return (
          <QuizEditor
            content={(draft ?? {}) as QuizContent}
            onChange={(next) => setDraft(next)}
          />
        );
      case 'CODING':
        return (
          <CodingEditor
            content={(draft ?? {}) as CodingContent}
            onChange={(next) => setDraft(next)}
          />
        );
      case 'REFACTORING':
        return (
          <RefactoringEditor
            content={(draft ?? {}) as RefactoringContent}
            onChange={(next) => setDraft(next)}
          />
        );
      case 'SYSTEM_DESIGN':
        return (
          <SystemDesignEditor
            content={(draft ?? {}) as SystemDesignContent}
            onChange={(next) => setDraft(next)}
          />
        );
      case 'CHAT':
        return (
          <ChatEditor
            content={(draft ?? {}) as ChatContent}
            onChange={(next) => setDraft(next)}
          />
        );
      case 'DOCUMENT_REVIEW':
        return (
          <DocumentReviewEditor
            content={(draft ?? {}) as DocumentReviewContent}
            onChange={(next) => setDraft(next)}
          />
        );
      default:
        return (
          <CustomEditor
            content={(draft ?? {}) as CustomContent}
            onChange={(next) => setDraft(next)}
          />
        );
    }
  }

  async function handleWizardApply(instruction: string) {
    if (!onAiEdit) throw new Error('AI edit not available');
    setWizardApplying(true);
    try {
      const result = await onAiEdit(instruction);
      if (!result || typeof result.generatedContent !== 'object' || result.generatedContent === null) {
        throw new Error('AI returned an empty or invalid patch');
      }
      applyAiPatch(result.generatedContent);
    } finally {
      setWizardApplying(false);
    }
  }

  const wizardEnabled = Boolean(teamId && blueprintId);

  return (
    <div className="space-y-3">
      {wizardEnabled && (
        <div className="flex items-center justify-between rounded-md border border-amber-500/30 bg-amber-500/[0.06] px-3 py-2">
          <div className="flex items-center gap-2 text-[11px] text-amber-800 dark:text-amber-300">
            <Sparkles className="h-3 w-3" />
            <span className="font-medium">Chat with the servant</span>
            <span className="text-muted-foreground">— it edits the form for you in real time.</span>
          </div>
          <WizardLauncher
            onClick={() => wizard.setOpen(true)}
            label="Open wizard"
            title="Open the live AI servant — chats and edits the form for you in real time"
            active={wizard.open || wizard.draftDirty}
          />
        </div>
      )}
      {wizardEnabled && <AiWizardSheet wizard={wizard} />}
      {!wizardEnabled && onAiEdit && (
        <div className="rounded-md border border-violet-500/30 bg-violet-500/[0.04] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
              <Sparkles className="h-3 w-3" />
              Ask AI to edit this step
            </div>
            {onWizardStream && (
              <div className="inline-flex items-center rounded-sm border border-violet-500/30 bg-background/40 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setAiMode('one-shot')}
                  className={cn(
                    'flex items-center gap-1 rounded-sm px-1.5 py-0.5 transition-colors',
                    aiMode === 'one-shot'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Wand2 className="h-2.5 w-2.5" /> One-shot
                </button>
                <button
                  type="button"
                  onClick={() => setAiMode('chat')}
                  className={cn(
                    'flex items-center gap-1 rounded-sm px-1.5 py-0.5 transition-colors',
                    aiMode === 'chat'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <MessageCircle className="h-2.5 w-2.5" /> Chat with the servant
                </button>
              </div>
            )}
          </div>
          {aiMode === 'one-shot' || !onWizardStream ? (
            <AiEditBoxBody
              stepType={step.type}
              canUndo={prevDraft !== null}
              onApply={applyAiPatch}
              onUndo={undoAiEdit}
              requestEdit={onAiEdit}
            />
          ) : (
            <StepWizardChat
              key={step.id}
              step={step}
              onStream={onWizardStream}
              onApplyInstruction={handleWizardApply}
              applying={wizardApplying}
            />
          )}
        </div>
      )}
      <DraftFieldRing
        active={wizard.draftDirty}
        streamingPatch={wizard.streamingPatch}
      >
        {renderEditor()}
      </DraftFieldRing>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button size="sm" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave} disabled={saving}>
          <Save className="h-3 w-3 mr-1" /> {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </div>
  );
}

function placeholderForType(type: string): string {
  switch (type) {
    case 'QUIZ':
      return 'e.g. make question 3 harder · add an MCQ on database indexing · rewrite the open-ended question to focus on tradeoffs';
    case 'CODING':
      return 'e.g. translate starter code to Python · add a hidden test for empty input · raise the time complexity expectation';
    case 'REFACTORING':
      return 'e.g. add a "magic numbers" smell · require extracting a helper function · add a hidden test for negative inputs';
    case 'SYSTEM_DESIGN':
      return 'e.g. add a write-heavy scaling hint · move "rate limiting" from out-of-scope to mustCover · target 100M users';
    case 'CHAT':
      return 'e.g. make the persona a skeptical staff engineer · add a trap question on CAP theorem · shorten the rapid-fire round';
    case 'DOCUMENT_REVIEW':
      return 'e.g. embed an off-by-one bug in the SQL · add a high-severity finding for missing input validation';
    default:
      return 'Describe the change you want…';
  }
}

interface AiEditBoxProps {
  stepType: string;
  canUndo: boolean;
  onApply: (next: unknown) => void;
  onUndo: () => void;
  requestEdit: (instruction: string) => Promise<{ generatedContent: unknown }>;
}

function AiEditBoxBody({ stepType, canUndo, onApply, onUndo, requestEdit }: AiEditBoxProps) {
  const [instruction, setInstruction] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleApply() {
    const trimmed = instruction.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const result = await requestEdit(trimmed);
      if (!result || typeof result.generatedContent !== 'object' || result.generatedContent === null) {
        throw new Error('AI returned an empty or invalid patch');
      }
      onApply(result.generatedContent);
      setInstruction('');
    } catch (e) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (e instanceof Error ? e.message : 'AI edit failed');
      setErr(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <Textarea
        value={instruction}
        onChange={(e) => setInstruction(e.target.value)}
        placeholder={placeholderForType(stepType)}
        rows={2}
        disabled={busy}
        className="text-[11px] resize-none"
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            handleApply();
          }
        }}
      />
      {err && <p className="text-[11px] text-destructive">{err}</p>}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] text-muted-foreground">
          Patches the form below — review then click <strong>Save changes</strong> to keep it.
        </p>
        <div className="flex items-center gap-1.5">
          {canUndo && (
            <Button size="sm" variant="ghost" className="h-7 text-[11px]" onClick={onUndo} disabled={busy}>
              <Undo2 className="h-3 w-3 mr-1" /> Undo last AI edit
            </Button>
          )}
          <Button
            size="sm"
            className="h-7 text-[11px]"
            onClick={handleApply}
            disabled={busy || !instruction.trim()}
          >
            {busy ? (
              <>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Applying…
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3 mr-1" /> Apply with AI
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
