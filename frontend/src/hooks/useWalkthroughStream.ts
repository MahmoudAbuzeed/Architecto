import { useEffect, useRef } from 'react';
import { walkthroughService } from '../services/walkthrough.service';
import { useWalkthroughStore } from '../store/walkthrough.store';

/**
 * Opens the SSE stream for a walkthrough session and pipes events into the
 * Zustand store. Safe to call multiple times — only one stream is active
 * per session at a time. The backend replays persisted steps on reconnect
 * without re-calling Claude.
 */
export function useWalkthroughStream(sessionId: string | null) {
  const ingestEvent = useWalkthroughStore((s) => s.ingestEvent);
  const isGenerationDone = useWalkthroughStore((s) => s.isGenerationDone);
  const status = useWalkthroughStore((s) => s.status);
  const controllerRef = useRef<AbortController | null>(null);
  const openedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    if (isGenerationDone) return;
    if (status === 'loading' || status === 'error') return;
    if (openedForRef.current === sessionId) return;

    openedForRef.current = sessionId;
    controllerRef.current = walkthroughService.streamWalkthrough(
      sessionId,
      (event) => ingestEvent(event),
      (message) => ingestEvent({ type: 'error', message }),
    );

    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
      openedForRef.current = null;
    };
  }, [sessionId, isGenerationDone, status, ingestEvent]);
}
