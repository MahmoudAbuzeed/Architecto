import { useCallback, useEffect, useRef, useState } from 'react';
import { applyPatch } from './jsonPatch';
import { streamWizardChat } from './wizardStream';
import type { WizardPatch, WizardTargetType } from './wizardTypes';
import { WIZARD_TARGET_LABELS } from './wizardTypes';

export interface WizardMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  applied?: boolean;
  stopped?: boolean;
}

export interface UseAiWizardArgs<T> {
  teamId: string | null | undefined;
  targetType: WizardTargetType;
  targetId: string;
  /** The user's current draft. */
  currentValue: T;
  /** Called every time the wizard streams a patch. Push it into your editor's draft state. */
  onDraftChange: (next: T) => void;
}

export interface UseAiWizardResult<T> {
  open: boolean;
  setOpen: (next: boolean) => void;
  messages: WizardMessage[];
  input: string;
  setInput: (next: string) => void;
  send: () => void;
  stop: () => void;
  reset: () => void;
  /** Restore the draft to whatever the user had when they opened the wizard. */
  undo: () => void;
  streaming: boolean;
  draftDirty: boolean;
  /** True when at least one patch has streamed in the current session. */
  streamingPatch: boolean;
  error: string | null;
  friendlyName: string;
  opener: string;
  /** Last optional one-line instruction the model proposed at end of message. */
  lastSuggestedInstruction: string | null;
  applyDraft: (next: T) => void;
}

function newId(): string {
  return Math.random().toString(36).slice(2);
}

export function useAiWizard<T>(args: UseAiWizardArgs<T>): UseAiWizardResult<T> {
  const { teamId, targetType, targetId, currentValue, onDraftChange } = args;
  const labels = WIZARD_TARGET_LABELS[targetType];

  const [open, setOpenState] = useState(false);
  const [messages, setMessages] = useState<WizardMessage[]>(() => [
    { id: newId(), role: 'assistant', content: labels.opener },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftDirty, setDraftDirty] = useState(false);
  const [streamingPatch, setStreamingPatch] = useState(false);
  const [lastSuggestedInstruction, setLastSuggestedInstruction] = useState<string | null>(null);

  const aborterRef = useRef<AbortController | null>(null);
  // Snapshot of the draft when the wizard was opened — restored by Undo.
  const snapshotRef = useRef<T | null>(null);
  // Live draft we patch as ops stream in. We hold our own copy so we can
  // chain ops within a single turn without race-y dependence on parent state.
  const liveDraftRef = useRef<T>(currentValue);

  // Keep the live ref in sync with the parent every render. This lets the user
  // type into the form between turns without us clobbering their edits.
  useEffect(() => {
    if (!streaming) {
      liveDraftRef.current = currentValue;
    }
  }, [currentValue, streaming]);

  useEffect(() => {
    return () => {
      aborterRef.current?.abort();
    };
  }, []);

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    if (next && snapshotRef.current === null) {
      snapshotRef.current = JSON.parse(JSON.stringify(currentValue ?? null)) as T;
    }
  }, [currentValue]);

  const reset = useCallback(() => {
    aborterRef.current?.abort();
    aborterRef.current = null;
    setStreaming(false);
    setStreamingPatch(false);
    setError(null);
    setLastSuggestedInstruction(null);
    setMessages([{ id: newId(), role: 'assistant', content: labels.opener }]);
    setInput('');
  }, [labels.opener]);

  const stop = useCallback(() => {
    aborterRef.current?.abort();
    aborterRef.current = null;
    setStreaming(false);
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last && last.role === 'assistant') {
        next[next.length - 1] = { ...last, stopped: true };
      }
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    if (snapshotRef.current === null) return;
    const restore = JSON.parse(JSON.stringify(snapshotRef.current)) as T;
    liveDraftRef.current = restore;
    onDraftChange(restore);
    setDraftDirty(false);
    setStreamingPatch(false);
  }, [onDraftChange]);

  const applyDraft = useCallback(
    (next: T) => {
      liveDraftRef.current = next;
      onDraftChange(next);
      setDraftDirty(true);
    },
    [onDraftChange],
  );

  const send = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;
    if (!teamId) {
      setError('No active team');
      return;
    }

    setError(null);
    setLastSuggestedInstruction(null);

    const userMsg: WizardMessage = { id: newId(), role: 'user', content: trimmed };
    const assistantId = newId();
    const assistantMsg: WizardMessage = { id: assistantId, role: 'assistant', content: '' };
    const nextMessages = [...messages, userMsg, assistantMsg];
    setMessages(nextMessages);
    setInput('');
    setStreaming(true);

    const wireHistory = nextMessages
      .filter((m) => m.id !== assistantId)
      .map((m) => ({ role: m.role, content: m.content }));

    // Snapshot once per session so Undo always returns to the pre-wizard state.
    if (snapshotRef.current === null) {
      snapshotRef.current = JSON.parse(JSON.stringify(currentValue ?? null)) as T;
    }
    // Send the LIVE draft ref so the model sees mid-conversation patches.
    liveDraftRef.current = currentValue;

    const aborter = streamWizardChat({
      teamId,
      targetType,
      targetId,
      messages: wireHistory,
      currentValue: liveDraftRef.current,
      callbacks: {
        onChunk: (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m)),
          );
        },
        onPatch: (patch: WizardPatch) => {
          const next = applyPatch(liveDraftRef.current, patch.ops);
          liveDraftRef.current = next;
          onDraftChange(next);
          setDraftDirty(true);
          setStreamingPatch(true);
        },
        onDone: ({ suggestedInstruction }) => {
          setLastSuggestedInstruction(suggestedInstruction);
          setStreaming(false);
          setStreamingPatch(false);
          aborterRef.current = null;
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
  }, [input, streaming, teamId, messages, targetType, targetId, currentValue, onDraftChange]);

  return {
    open,
    setOpen,
    messages,
    input,
    setInput,
    send,
    stop,
    reset,
    undo,
    streaming,
    draftDirty,
    streamingPatch,
    error,
    friendlyName: labels.friendlyName,
    opener: labels.opener,
    lastSuggestedInstruction,
    applyDraft,
  };
}
