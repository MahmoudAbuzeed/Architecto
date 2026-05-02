import { useMemo } from 'react';
import { useAiWizard } from './useAiWizard';
import { AiWizardSheet } from './AiWizardSheet';
import { WizardLauncher } from './WizardLauncher';
import type { WizardTargetType } from './wizardTypes';

interface ListProps {
  teamId: string | null | undefined;
  targetType: WizardTargetType;
  targetId: string;
  /** Current list of strings (from the page state). */
  items: string[];
  /** Called every time the wizard streams a patch. Persist immediately. */
  onChange: (next: string[]) => Promise<void> | void;
  title?: string;
  compact?: boolean;
}

/**
 * Drop-in wizard launcher for any list-of-strings field on the Standards page.
 * Internally wraps the list as `{items}` so the JSON-Patch protocol can target
 * `/items/-` etc. Persists each patch via `onChange` (the page already
 * auto-saves per-item, so streaming patches naturally hit the same path).
 */
export function StringListWizard({
  teamId, targetType, targetId, items, onChange, title, compact,
}: ListProps) {
  type Wrapped = { items: string[] };
  const currentValue = useMemo<Wrapped>(() => ({ items }), [items]);

  const wizard = useAiWizard<Wrapped>({
    teamId,
    targetType,
    targetId,
    currentValue,
    onDraftChange: (next) => {
      void onChange(next.items ?? []);
    },
  });

  if (!teamId) return null;

  return (
    <>
      <WizardLauncher
        onClick={() => wizard.setOpen(true)}
        active={wizard.open || wizard.draftDirty}
        compact={compact}
        title={title}
      />
      <AiWizardSheet wizard={wizard} title={title} />
    </>
  );
}

interface StringFieldProps {
  teamId: string | null | undefined;
  targetType: WizardTargetType;
  targetId: string;
  value: string;
  onChange: (next: string) => Promise<void> | void;
  title?: string;
  compact?: boolean;
}

/**
 * Sister component for single-string fields (e.g. track description).
 */
export function StringFieldWizard({
  teamId, targetType, targetId, value, onChange, title, compact,
}: StringFieldProps) {
  type Wrapped = { value: string };
  const currentValue = useMemo<Wrapped>(() => ({ value }), [value]);

  const wizard = useAiWizard<Wrapped>({
    teamId,
    targetType,
    targetId,
    currentValue,
    onDraftChange: (next) => {
      void onChange(next.value ?? '');
    },
  });

  if (!teamId) return null;

  return (
    <>
      <WizardLauncher
        onClick={() => wizard.setOpen(true)}
        active={wizard.open || wizard.draftDirty}
        compact={compact}
        title={title}
      />
      <AiWizardSheet wizard={wizard} title={title} />
    </>
  );
}
