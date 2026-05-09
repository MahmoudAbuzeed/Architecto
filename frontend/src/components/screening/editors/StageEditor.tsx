import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';
import type { BlueprintStep } from '@/services/screening.service';
import { QuizEditor } from './QuizEditor';
import { CodingEditor } from './CodingEditor';
import { ChatEditor } from './ChatEditor';
import { DocumentReviewEditor } from './DocumentReviewEditor';
import { CustomEditor } from './CustomEditor';
import { RefactoringEditor } from './RefactoringEditor';
import { SystemDesignEditor } from './SystemDesignEditor';
import type {
  QuizContent, CodingContent, ChatContent, DocumentReviewContent, CustomContent,
  RefactoringContent, SystemDesignContent,
} from './types';
import { useAiWizard } from '@/components/screening/wizard/useAiWizard';
import { AiWizardInline } from '@/components/screening/wizard/AiWizardInline';
import { DraftFieldRing } from '@/components/screening/wizard/DraftPill';
import { targetForStepType } from '@/components/screening/wizard/wizardTypes';

interface Props {
  step: BlueprintStep;
  onSave: (patch: { generatedContent: unknown }) => Promise<void>;
  onCancel: () => void;
  /** Active team id — required for the live AI wizard. */
  teamId?: string | null;
  /** Blueprint id — required to scope the wizard to this step's parent. */
  blueprintId?: string;
}

export function StageEditor({ step, onSave, onCancel, teamId, blueprintId }: Props) {
  const [draft, setDraft] = useState<unknown>(() => step.generatedContent ?? {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wizard = useAiWizard<unknown>({
    teamId,
    targetType: targetForStepType(step.type),
    targetId: blueprintId ? `${blueprintId}:${step.id}` : step.id,
    currentValue: draft,
    onDraftChange: setDraft,
    // Auto-persist after each AI run so the DB always matches the form.
    onAutoSave: async (next) => {
      await onSave({ generatedContent: next });
    },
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

  function renderEditor() {
    switch (step.type) {
      case 'QUIZ':
        return <QuizEditor content={(draft ?? {}) as QuizContent} onChange={setDraft} />;
      case 'CODING':
        return <CodingEditor content={(draft ?? {}) as CodingContent} onChange={setDraft} />;
      case 'REFACTORING':
        return <RefactoringEditor content={(draft ?? {}) as RefactoringContent} onChange={setDraft} />;
      case 'SYSTEM_DESIGN':
        return <SystemDesignEditor content={(draft ?? {}) as SystemDesignContent} onChange={setDraft} />;
      case 'CHAT':
        return <ChatEditor content={(draft ?? {}) as ChatContent} onChange={setDraft} />;
      case 'DOCUMENT_REVIEW':
        return <DocumentReviewEditor content={(draft ?? {}) as DocumentReviewContent} onChange={setDraft} />;
      default:
        return <CustomEditor content={(draft ?? {}) as CustomContent} onChange={setDraft} />;
    }
  }

  const wizardEnabled = Boolean(teamId && blueprintId);

  return (
    <div className="space-y-3">
      {wizardEnabled && (
        <AiWizardInline
          wizard={wizard}
          label="Ask the servant to edit this step"
          placeholder={placeholderForType(step.type)}
        />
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
