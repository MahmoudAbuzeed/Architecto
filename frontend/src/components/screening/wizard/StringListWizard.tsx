import { useMemo } from 'react';
import { useAiWizard } from './useAiWizard';
import { AiWizardInline } from './AiWizardInline';
import type { WizardTargetType } from './wizardTypes';

interface ListProps {
  teamId: string | null | undefined;
  targetType: WizardTargetType;
  targetId: string;
  /** Current list of strings (from the page state). */
  items: string[];
  /**
   * Called for each streaming patch. Use this to update local UI state.
   * If `onAutoSave` is omitted, this is also used to persist the AI's edits
   * (matches the StandardsPage pattern where onChange already saves per-item).
   */
  onChange: (next: string[]) => Promise<void> | void;
  /**
   * Optional. If provided, called once after the AI run completes to persist
   * the result to the DB. Use when `onChange` only updates local state and
   * a separate save method is needed.
   */
  onAutoSave?: (next: string[]) => Promise<void> | void;
  placeholder?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Drop-in inline wizard for any list-of-strings field on the Standards page.
 * Wraps the list as `{items}` so JSON-Patch can target `/items/-` etc. The
 * `onChange` prop already auto-saves per-item, so we re-use it as `onAutoSave`.
 */
export function StringListWizard({
  teamId, targetType, targetId, items, onChange, onAutoSave, placeholder, label, compact, className,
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
    onAutoSave: async (next) => {
      await (onAutoSave ?? onChange)(next.items ?? []);
    },
  });

  if (!teamId) return null;

  return (
    <AiWizardInline
      wizard={wizard}
      placeholder={placeholder ?? 'e.g. add an item about ownership · tighten the wording · drop the last item'}
      label={label}
      compact={compact}
      className={className}
    />
  );
}

interface StringFieldProps {
  teamId: string | null | undefined;
  targetType: WizardTargetType;
  targetId: string;
  value: string;
  onChange: (next: string) => Promise<void> | void;
  /** Optional persist-to-DB callback. Defaults to onChange. */
  onAutoSave?: (next: string) => Promise<void> | void;
  placeholder?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Sister component for single-string fields (e.g. track description).
 */
export function StringFieldWizard({
  teamId, targetType, targetId, value, onChange, onAutoSave, placeholder, label, compact, className,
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
    onAutoSave: async (next) => {
      await (onAutoSave ?? onChange)(next.value ?? '');
    },
  });

  if (!teamId) return null;

  return (
    <AiWizardInline
      wizard={wizard}
      placeholder={placeholder ?? 'e.g. make it crisper · expand on what this discipline owns'}
      label={label}
      compact={compact}
      className={className}
    />
  );
}
