import { useCallback, useEffect, useRef, useState } from 'react';
import { applyPatch } from './jsonPatch';
import { streamWizardChat } from './wizardStream';
import type { WizardPatch, WizardTargetType } from './wizardTypes';
import { WIZARD_TARGET_LABELS } from './wizardTypes';

export interface UseAiWizardArgs<T> {
  teamId: string | null | undefined;
  targetType: WizardTargetType;
  targetId: string;
  /** The user's current draft. */
  currentValue: T;
  /** Called every time the wizard streams a patch. Push it into your editor's draft state. */
  onDraftChange: (next: T) => void;
  /**
   * Called once after the stream's `done` frame, IF at least one patch applied.
   * The single-shot UX persists the AI's edits to the DB without a manual Save click.
   */
  onAutoSave?: (draft: T) => Promise<void>;
}

export interface UseAiWizardResult<T> {
  /** Send a single instruction. The model edits the draft in-flight, then we auto-save. */
  submit: (instruction: string) => void;
  /** Abort the in-flight stream. */
  stop: () => void;
  /** Restore the draft to the pre-wizard snapshot AND re-save so DB matches UI. */
  undo: () => void;
  /** Re-run the most recent instruction (after a transient failure). */
  retry: () => void;
  streaming: boolean;
  /** True while patches are actively streaming in the current submit. */
  streamingPatch: boolean;
  /** Auto-save in flight. */
  saving: boolean;
  /** True once at least one patch has applied this session (form has servant edits). */
  draftDirty: boolean;
  /** Timestamp of the last successful auto-save. */
  lastSavedAt: number | null;
  error: string | null;
  friendlyName: string;
  /**
   * Prose the AI emitted during the most recent turn. Empty until streaming
   * starts; appended as chunks arrive. Useful when a turn produces no patch
   * (clarifying question, refusal, etc.) so the UI can show the reply
   * instead of looking unchanged.
   */
  assistantMessage: string;
  /** Manual draft change — keeps snapshot semantics intact for Undo. */
  applyDraft: (next: T) => void;
}

export function useAiWizard<T>(args: UseAiWizardArgs<T>): UseAiWizardResult<T> {
  const { teamId, targetType, targetId, currentValue, onDraftChange, onAutoSave } = args;
  const labels = WIZARD_TARGET_LABELS[targetType];

  const [streaming, setStreaming] = useState(false);
  const [streamingPatch, setStreamingPatch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draftDirty, setDraftDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assistantMessage, setAssistantMessage] = useState('');

  const aborterRef = useRef<AbortController | null>(null);
  // Snapshot of the draft taken on the FIRST submit of the session. Used by Undo.
  // Cleared after a successful Undo so the next submit captures a fresh snapshot.
  const snapshotRef = useRef<T | null>(null);
  // Live draft we patch as ops stream in. Held separately so chained ops within
  // a single turn don't race with parent setState.
  const liveDraftRef = useRef<T>(currentValue);
  // Last instruction submitted, retained for Retry.
  const lastInstructionRef = useRef<string | null>(null);
  // Per-submit flag — at least one patch arrived, so we should auto-save on done.
  const patchedThisRunRef = useRef(false);

  // Keep live ref in sync with parent edits between turns. We never overwrite
  // mid-stream because the parent's state mirrors our own patches.
  useEffect(() => {
    if (!streaming) {
      liveDraftRef.current = currentValue;
    }
  }, [currentValue, streaming]);

  useEffect(() => {
    return () => aborterRef.current?.abort();
  }, []);

  const stop = useCallback(() => {
    aborterRef.current?.abort();
    aborterRef.current = null;
    setStreaming(false);
    setStreamingPatch(false);
  }, []);

  const runAutoSave = useCallback(async (draft: T) => {
    if (!onAutoSave) return;
    setSaving(true);
    setError(null);
    try {
      await onAutoSave(draft);
      setLastSavedAt(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }, [onAutoSave]);

  const undo = useCallback(() => {
    if (snapshotRef.current === null) return;
    const restore = JSON.parse(JSON.stringify(snapshotRef.current)) as T;
    liveDraftRef.current = restore;
    onDraftChange(restore);
    // Clear snapshot so the next submit captures a fresh pre-wizard state.
    snapshotRef.current = null;
    setDraftDirty(false);
    setStreamingPatch(false);
    void runAutoSave(restore);
  }, [onDraftChange, runAutoSave]);

  const applyDraft = useCallback(
    (next: T) => {
      liveDraftRef.current = next;
      onDraftChange(next);
      setDraftDirty(true);
    },
    [onDraftChange],
  );

  const runSubmit = useCallback((instruction: string) => {
    const trimmed = instruction.trim();
    if (!trimmed || streaming) return;
    if (!teamId) {
      setError('No active team');
      return;
    }

    setError(null);
    setLastSavedAt(null);
    setAssistantMessage('');
    lastInstructionRef.current = trimmed;
    patchedThisRunRef.current = false;

    // Snapshot once per session so Undo always returns to the pre-wizard state.
    if (snapshotRef.current === null) {
      snapshotRef.current = JSON.parse(JSON.stringify(currentValue ?? null)) as T;
    }
    liveDraftRef.current = currentValue;

    setStreaming(true);

    const aborter = streamWizardChat({
      teamId,
      targetType,
      targetId,
      messages: [{ role: 'user', content: trimmed }],
      currentValue: liveDraftRef.current,
      callbacks: {
        // Capture prose so we can surface it when a turn produces no patch
        // (clarifying question, refusal). When a patch *does* apply, the
        // accompanying one-line ack is also worth showing.
        onChunk: (text) => {
          setAssistantMessage((prev) => prev + text);
        },
        onPatch: (patch: WizardPatch) => {
          const next = applyPatch(liveDraftRef.current, patch.ops);
          liveDraftRef.current = next;
          onDraftChange(next);
          setDraftDirty(true);
          setStreamingPatch(true);
          patchedThisRunRef.current = true;
        },
        onDone: () => {
          setStreaming(false);
          setStreamingPatch(false);
          aborterRef.current = null;
          if (patchedThisRunRef.current) {
            void runAutoSave(liveDraftRef.current);
          }
        },
        onError: (err) => {
          setError(err);
          setStreaming(false);
          setStreamingPatch(false);
          aborterRef.current = null;
        },
      },
    });
    aborterRef.current = aborter;
  }, [streaming, teamId, currentValue, targetType, targetId, onDraftChange, runAutoSave]);

  const submit = useCallback((instruction: string) => {
    runSubmit(instruction);
  }, [runSubmit]);

  const retry = useCallback(() => {
    if (lastInstructionRef.current) runSubmit(lastInstructionRef.current);
  }, [runSubmit]);

  return {
    submit,
    stop,
    undo,
    retry,
    streaming,
    streamingPatch,
    saving,
    draftDirty,
    lastSavedAt,
    error,
    friendlyName: labels.friendlyName,
    assistantMessage,
    applyDraft,
  };
}
