import { useEffect } from 'react';
import { walkthroughService } from '../services/walkthrough.service';
import { useWalkthroughStore } from '../store/walkthrough.store';

/**
 * Opens the SSE stream for a walkthrough session exactly once and pipes events
 * into the Zustand store, keeping that single stream alive across every status
 * change (streaming → playing → paused → checkpoint → ask).
 *
 * It must NOT re-subscribe to `status`. If it did, the first step flipping the
 * status streaming→playing would tear down and reopen the SSE mid-generation —
 * and the backend reads that reconnect as an interruption (steps already
 * persisted + still 'generating'), finalizing the whole walkthrough after a
 * single step. Every later pause/ask/checkpoint would do the same. So the stream
 * is torn down ONLY on unmount or when the sessionId changes; we detect the
 * one-time "ready to stream" moment by reading the store at mount and, if it's
 * not ready yet (initialize() still resolving), subscribing just until it is.
 *
 * The backend replays persisted steps on a genuine reconnect (a real page
 * reload) without re-calling Claude.
 */
export function useWalkthroughStream(sessionId: string | null) {
  useEffect(() => {
    if (!sessionId) return;

    let controller: AbortController | null = null;

    const openIfReady = (status: string, isGenerationDone: boolean): boolean => {
      if (controller) return true; // already streaming
      // Terminal or not-yet-ready states never open a stream. Only a live
      // 'streaming' session (initialize() mapped a 'generating' session here)
      // should connect; 'playing' can also occur on a reconnect race.
      if (isGenerationDone) return true; // done — nothing to open, stop waiting
      if (status !== 'streaming' && status !== 'playing') return false;

      controller = walkthroughService.streamWalkthrough(
        sessionId,
        (event) => useWalkthroughStore.getState().ingestEvent(event),
        (message) =>
          useWalkthroughStore.getState().ingestEvent({ type: 'error', message }),
      );
      return true;
    };

    // Open now if already streamable, otherwise wait for the loading→streaming
    // transition via a single subscription that unsubscribes itself once opened.
    const { status, isGenerationDone } = useWalkthroughStore.getState();
    let unsubscribe: (() => void) | null = null;
    if (!openIfReady(status, isGenerationDone)) {
      unsubscribe = useWalkthroughStore.subscribe((s) => {
        if (openIfReady(s.status, s.isGenerationDone)) {
          unsubscribe?.();
          unsubscribe = null;
        }
      });
    }

    return () => {
      unsubscribe?.();
      controller?.abort();
      controller = null;
    };
  }, [sessionId]);
}
