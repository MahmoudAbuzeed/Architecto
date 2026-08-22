import { create } from 'zustand';
import type { Message, DesignSession, Design, TokenUsage } from '../types';
import { chatService } from '../services/chat.service';
import { learnService } from '../services/learn.service';
import { useAuthStore } from './auth.store';
import { getUserTier } from '../hooks/useSubscription';
import { celebrate } from '../lib/celebrate';
import { trackInteraction } from '../lib/activity-tracker';
import { useArchieStore } from './archie.store';
import { toast } from '../lib/toast';

/**
 * After a DESIGN generation completes for a free-tier user, optimistically lock
 * the Design tool so the UI "closes" it without waiting for a profile refetch.
 * The server (getProfile.freeDesignLocked) is authoritative on the next load.
 */
function lockFreeDesignIfSpent(mode: string | undefined) {
  if (mode !== 'DESIGN') return;
  if (getUserTier(useAuthStore.getState().user) === 'free') {
    useAuthStore.getState().lockFreeDesign();
  }
}

/**
 * The post-taste conversion moment: a free user just generated their one free
 * design. The backend is authoritative (doneData.freeDesignJustUsed) — we only
 * surface the value-reveal upsell once ever per user (persisted), so it never
 * nags across reloads or return visits.
 */
const VALUE_REVEAL_SEEN_KEY = 'architecto.valueRevealSeen';
function shouldShowValueReveal(freeDesignJustUsed: boolean | undefined): boolean {
  if (!freeDesignJustUsed) return false;
  if (getUserTier(useAuthStore.getState().user) !== 'free') return false;
  try {
    if (localStorage.getItem(VALUE_REVEAL_SEEN_KEY) === '1') return false;
    localStorage.setItem(VALUE_REVEAL_SEEN_KEY, '1');
  } catch {
    /* localStorage unavailable — still show this session */
  }
  return true;
}

/**
 * Post-turn credit handling. Subscribers are "unlimited (fair use)" — we never
 * show them the out-of-credits modal (a 0 balance just means they were degraded
 * to the faster model, handled via a gentle one-time notice). Only genuine free
 * users hit the modal at 0. (A purchased day pass makes the user a time-boxed
 * Pro subscriber, so they follow the subscriber path, not this one.)
 */
function handlePostTurnCredits(
  doneData: { creditsRemaining?: number; fairUseDegraded?: boolean },
  onOutOfCredits: () => void,
): void {
  if (doneData.creditsRemaining !== undefined) {
    useAuthStore.getState().updateCredits(doneData.creditsRemaining);
  }
  const isSubscriber = getUserTier(useAuthStore.getState().user) !== 'free';

  if (doneData.fairUseDegraded) {
    // Gentle "you're above normal usage" notice — once per calendar month.
    const key = `architecto.fairUseNotice.${new Date().toISOString().slice(0, 7)}`;
    try {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, '1');
        toast.info(
          "You're way above normal usage this month — still working, just on our faster model. It resets on renewal.",
        );
      }
    } catch {
      /* localStorage unavailable — skip the notice */
    }
  }

  if (
    !isSubscriber &&
    doneData.creditsRemaining !== undefined &&
    doneData.creditsRemaining <= 0
  ) {
    onOutOfCredits();
  }
}
import { log } from '../lib/log';
import type { TopicCompletionData } from '../components/learn/TopicSummaryCard';

// ─── RAF-based chunk batcher ─────────────────────────────────────────────────
// Accumulates stream chunks and flushes to Zustand at ~60fps max,
// preventing hundreds of micro-renders per response.
function createChunkBatcher(flush: (accumulated: string) => void) {
  let buffer = '';
  let rafId: number | null = null;

  return {
    push(chunk: string) {
      buffer += chunk;
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          const toFlush = buffer;
          buffer = '';
          flush(toFlush);
        });
      }
    },
    /** Immediately flush any remaining buffered content (call on stream end). */
    flushSync() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (buffer) {
        const toFlush = buffer;
        buffer = '';
        flush(toFlush);
      }
    },
    cancel() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      buffer = '';
    },
  };
}

// Inject adaptive difficulty context based on exercise performance
function buildAdaptiveContext(perf: { correct: number; total: number }): string {
  if (perf.total < 2) return '';
  const rate = perf.correct / perf.total;
  if (rate <= 0.33) {
    return '\n\n[ADAPTIVE: Learner is struggling (score: ' + perf.correct + '/' + perf.total + '). Slow down, simplify explanations, use more analogies and smaller examples. Reduce exercise difficulty.]';
  }
  if (rate >= 0.85) {
    return '\n\n[ADAPTIVE: Learner is excelling (score: ' + perf.correct + '/' + perf.total + '). Increase challenge level, add harder exercises, skip basic explanations. They\'re ready for advanced content!]';
  }
  return '';
}

function parseTopicCompletion(content: string): TopicCompletionData | null {
  // Match both topicComplete and deepDiveComplete JSON blocks
  const match = content.match(/```json\s*(\{[\s\S]*?"(?:topicComplete|deepDiveComplete)"\s*:\s*true[\s\S]*?\})\s*```/);
  if (!match) return null;
  try {
    const data = JSON.parse(match[1]) as TopicCompletionData;
    if (data.topicComplete) return data;
    // Handle deepDiveComplete — map it to the same structure
    if ((data as unknown as Record<string, unknown>).deepDiveComplete) {
      return { ...data, topicComplete: true, isDeepDive: true } as TopicCompletionData;
    }
    return null;
  } catch {
    return null;
  }
}

// "Review Later" dismissals persist per session so the summary card doesn't
// resurrect on every reload of a completed session.
const completionDismissedKey = (sessionId: string) => `learn-completion-dismissed:${sessionId}`;

/**
 * Recover topic completion from a loaded session's message history.
 * Without this, the summary card only ever existed during live streaming —
 * reload the page after finishing a topic and the completion UI (XP, next
 * topic, certificate) silently vanished.
 */
function findCompletionInMessages(
  session: DesignSession,
  messages: Message[],
): TopicCompletionData | null {
  if (session.mode !== 'LEARN') return null;
  if (localStorage.getItem(completionDismissedKey(session.id))) return null;
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role !== 'ASSISTANT' || !msg.content.includes('"topicComplete"')) continue;
    const data = parseTopicCompletion(msg.content);
    if (data) return data;
  }
  return null;
}

/** What triggered the UpgradeToPro modal, so it can show tailored copy. */
export type UpgradeReason =
  | 'design'
  | 'learn-daily'
  | 'walkthrough'
  | 'career'
  | 'company-prep'
  | 'interview'
  | 'mock'
  | 'generate-topics'
  | 'voice';

interface ChatState {
  sessions: DesignSession[];
  currentSession: DesignSession | null;
  messages: Message[];
  currentDesign: Design | null;
  streamingContent: string;
  isStreaming: boolean;
  isLoading: boolean;
  abortController: AbortController | null;
  lastUsage: TokenUsage | null;
  showOutOfCredits: boolean;
  /** Free user hit a Pro-gated action (e.g. a 2nd design) — show upgrade prompt. */
  showUpgradeToPro: boolean;
  /** Which gate triggered the upgrade prompt, so the modal shows the right copy. */
  upgradeReason: UpgradeReason;
  /** Free user just spent their one free design — show the value-reveal upsell. */
  showValueReveal: boolean;
  topicCompletionData: TopicCompletionData | null;
  exercisePerformance: { correct: number; total: number };
  /** Last response contained a design that the backend failed to save. */
  designSaveFailed: boolean;
  /**
   * Platform AI outage — the Anthropic provider is unavailable to us (out of
   * credit / dead key / overloaded) or an admin flipped the AI kill-switch.
   * Set reactively when an AI request/stream returns code AI_UNAVAILABLE; cleared
   * when any AI turn next succeeds. Drives the app-wide AiStatusBanner. This is
   * NOT a per-user credit/plan gate — those are showOutOfCredits / showUpgradeToPro.
   */
  aiOutage: boolean;

  loadSessions: () => Promise<void>;
  loadSession: (sessionId: string) => Promise<void>;
  createSession: (title: string, initialMessage?: string, description?: string, mode?: string, language?: string) => Promise<string>;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (content: string, whiteboardImage?: string, attachmentUrls?: string[]) => void;
  streamInitial: () => void;
  stopStreaming: () => void;
  setCurrentDesign: (design: Design | null) => void;
  clearCurrentSession: () => void;
  setShowOutOfCredits: (show: boolean) => void;
  setAiOutage: (active: boolean) => void;
  setShowUpgradeToPro: (show: boolean, reason?: UpgradeReason) => void;
  setShowValueReveal: (show: boolean) => void;
  clearTopicCompletion: () => void;
  recordExerciseResult: (correct: boolean) => void;
  clearDesignSaveFailed: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  currentDesign: null,
  streamingContent: '',
  isStreaming: false,
  isLoading: false,
  abortController: null,
  lastUsage: null,
  showOutOfCredits: false,
  showUpgradeToPro: false,
  upgradeReason: 'design',
  showValueReveal: false,
  aiOutage: false,
  topicCompletionData: null,
  exercisePerformance: { correct: 0, total: 0 },
  designSaveFailed: false,

  loadSessions: async () => {
    set({ isLoading: true });
    try {
      const sessions = await chatService.getSessions();
      set({ sessions, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  loadSession: async (sessionId: string) => {
    set({ isLoading: true });
    try {
      const session = await chatService.getSession(sessionId);
      const messages = session.messages || [];
      set({
        currentSession: session,
        messages,
        currentDesign: session.design || null,
        // Restore (or clear, when switching sessions) the completion card
        topicCompletionData: findCompletionInMessages(session, messages),
        isLoading: false,
      });
    } catch {
      set({
        isLoading: false,
        currentSession: null,
        messages: [],
        currentDesign: null,
      });
    }
  },

  createSession: async (title, initialMessage?, description?, mode?, language?) => {
    const { sessionId } = await chatService.createSession(
      title,
      initialMessage,
      description,
      mode,
      language,
    );
    trackInteraction('design_session_started', { mode: mode ?? 'DESIGN' });
    return sessionId;
  },

  deleteSession: async (sessionId: string) => {
    await chatService.deleteSession(sessionId);
    const { sessions, currentSession } = get();
    set({
      sessions: sessions.filter((s) => s.id !== sessionId),
      currentSession:
        currentSession?.id === sessionId ? null : currentSession,
    });
  },

  sendMessage: (content: string, whiteboardImage?: string, attachmentUrls?: string[]) => {
    const { currentSession, exercisePerformance } = get();
    if (!currentSession) return;

    // Inject adaptive difficulty context for learn mode based on exercise performance
    const isLearnMode = currentSession.mode === 'LEARN';
    const adaptiveCtx = isLearnMode ? buildAdaptiveContext(exercisePerformance) : '';
    const effectiveContent = adaptiveCtx ? content + adaptiveCtx : content;

    // Add user message to local state immediately (show original content, not injected context)
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: 'USER',
      content,
      sessionId: currentSession.id,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      streamingContent: '',
      isStreaming: true,
      lastUsage: null,
      designSaveFailed: false,
    }));

    const sessionId = currentSession.id;
    const batcher = createChunkBatcher((accumulated) => {
      if (get().currentSession?.id !== sessionId) return;
      set((state) => ({
        streamingContent: state.streamingContent + accumulated,
      }));
    });
    const controller = chatService.streamMessage(
      sessionId,
      effectiveContent,
      (chunk) => {
        if (get().currentSession?.id !== sessionId) return;
        batcher.push(chunk);
      },
      (doneData) => {
        if (get().currentSession?.id !== sessionId) { batcher.cancel(); return; }
        batcher.flushSync();
        const { streamingContent, messages } = get();
        const assistantMessage: Message = {
          id: `temp-${Date.now()}`,
          role: 'ASSISTANT',
          content: streamingContent,
          sessionId,
          createdAt: new Date().toISOString(),
        };
        set({
          messages: [...messages, assistantMessage],
          streamingContent: '',
          isStreaming: false,
          abortController: null,
          lastUsage: doneData.usage || null,
          designSaveFailed: doneData.designSaveFailed === true,
          // A successful turn means the provider is back — clear any outage banner.
          aiOutage: false,
        });

        handlePostTurnCredits(doneData, () => set({ showOutOfCredits: true }));

        if (
          !doneData.designSaveFailed &&
          streamingContent.includes('"summary"') &&
          streamingContent.includes('"components"')
        ) {
          lockFreeDesignIfSpent(get().currentSession?.mode);
          if (shouldShowValueReveal(doneData.freeDesignJustUsed)) {
            set({ showValueReveal: true });
          }
          // Celebrate a freshly generated design (reduced-motion guarded inside).
          celebrate('medium');
          get().loadSession(sessionId);
        }

        // Detect topic completion or deep dive completion in learn mode
        if (
          (streamingContent.includes('"topicComplete"') || streamingContent.includes('"deepDiveComplete"')) &&
          streamingContent.includes('true')
        ) {
          const completionData = parseTopicCompletion(streamingContent);
          if (completionData) {
            const perf = get().exercisePerformance;
            if (perf.total > 0) {
              completionData.exerciseResults = perf;
            }
            set({ topicCompletionData: completionData });
            celebrate('major');
            useArchieStore.getState().setMood('celebrating', 5000);
          }
        }
      },
      (error, code) => {
        log.error('Stream error', error);
        batcher.cancel();
        if (get().currentSession?.id !== sessionId) return;
        set({ isStreaming: false, abortController: null });

        if (code === 'AI_UNAVAILABLE') {
          // Platform AI outage (Anthropic down / kill-switch), NOT the user's
          // plan. Raise the app-wide banner + a non-blocking toast; the honest
          // message is copy-controlled by AiStatusBanner (free vs paid).
          set({ aiOutage: true });
          toast.error(error || 'AI features are temporarily unavailable. Please try again shortly.');
        } else if (code === 'UPGRADE_REQUIRED') {
          set({
            showUpgradeToPro: true,
            upgradeReason:
              get().currentSession?.mode === 'LEARN' ? 'learn-daily' : 'design',
          });
        } else if (error.includes('credits') || error.includes('subscribe')) {
          set({ showOutOfCredits: true });
        } else {
          // Streams use fetch(), not the axios instance, so the global error
          // safety net can't see them — surface the failure here instead of
          // leaving the user staring at a stalled, empty response.
          toast.error(error || 'Something went wrong. Please try again.');
        }
      },
      whiteboardImage,
      attachmentUrls,
    );

    set({ abortController: controller });
  },

  streamInitial: () => {
    const { currentSession } = get();
    if (!currentSession) return;

    const sessionId = currentSession.id;
    set({ streamingContent: '', isStreaming: true, lastUsage: null, designSaveFailed: false });
    if (currentSession.mode === 'LEARN') {
      useArchieStore.getState().setMood('curious', 2500);
    }

    const batcher = createChunkBatcher((accumulated) => {
      if (get().currentSession?.id !== sessionId) return;
      set((state) => ({
        streamingContent: state.streamingContent + accumulated,
      }));
    });
    const controller = chatService.streamInitialResponse(
      sessionId,
      (chunk) => {
        if (get().currentSession?.id !== sessionId) return;
        batcher.push(chunk);
      },
      (doneData) => {
        if (get().currentSession?.id !== sessionId) { batcher.cancel(); return; }
        batcher.flushSync();
        const { streamingContent, messages } = get();
        const assistantMessage: Message = {
          id: `temp-${Date.now()}`,
          role: 'ASSISTANT',
          content: streamingContent,
          sessionId,
          createdAt: new Date().toISOString(),
        };
        set({
          messages: [...messages, assistantMessage],
          streamingContent: '',
          isStreaming: false,
          abortController: null,
          lastUsage: doneData.usage || null,
          designSaveFailed: doneData.designSaveFailed === true,
          // A successful turn means the provider is back — clear any outage banner.
          aiOutage: false,
        });

        handlePostTurnCredits(doneData, () => set({ showOutOfCredits: true }));

        if (!doneData.designSaveFailed) {
          lockFreeDesignIfSpent(get().currentSession?.mode);
          if (shouldShowValueReveal(doneData.freeDesignJustUsed)) {
            set({ showValueReveal: true });
          }
        }
      },
      (error, code) => {
        log.error('Stream error', error);
        batcher.cancel();
        if (get().currentSession?.id !== sessionId) return;
        set({ isStreaming: false, abortController: null });

        if (code === 'AI_UNAVAILABLE') {
          // Platform AI outage (Anthropic down / kill-switch), NOT the user's
          // plan. Raise the app-wide banner + a non-blocking toast; the honest
          // message is copy-controlled by AiStatusBanner (free vs paid).
          set({ aiOutage: true });
          toast.error(error || 'AI features are temporarily unavailable. Please try again shortly.');
        } else if (code === 'UPGRADE_REQUIRED') {
          set({
            showUpgradeToPro: true,
            upgradeReason:
              get().currentSession?.mode === 'LEARN' ? 'learn-daily' : 'design',
          });
        } else if (error.includes('credits') || error.includes('subscribe')) {
          set({ showOutOfCredits: true });
        } else {
          // Streams use fetch(), not the axios instance, so the global error
          // safety net can't see them — surface the failure here instead of
          // leaving the user staring at a stalled, empty response.
          toast.error(error || 'Something went wrong. Please try again.');
        }
      },
    );

    set({ abortController: controller });
  },

  stopStreaming: () => {
    const { abortController, streamingContent, messages, currentSession } = get();
    if (!abortController) return;
    abortController.abort();

    // Commit whatever streamed so far as an assistant message. The streaming
    // block in <ChatPanel> only renders while `isStreaming` is true, so if we
    // just flip the flag off without committing `streamingContent`, every
    // visible token disappears — the screen goes blank (the reported "white,
    // content vanishes" bug, most painful for Learn lessons streamed via
    // streamInitial()). Preserve the partial response instead.
    if (streamingContent.trim()) {
      const assistantMessage: Message = {
        id: `temp-${Date.now()}`,
        role: 'ASSISTANT',
        content: streamingContent,
        sessionId: currentSession?.id ?? '',
        createdAt: new Date().toISOString(),
      };
      set({
        messages: [...messages, assistantMessage],
        streamingContent: '',
        isStreaming: false,
        abortController: null,
      });
    } else {
      set({ streamingContent: '', isStreaming: false, abortController: null });
    }
  },

  setCurrentDesign: (design) => set({ currentDesign: design }),

  setShowOutOfCredits: (show) => set({ showOutOfCredits: show }),
  setAiOutage: (active) => set({ aiOutage: active }),
  setShowUpgradeToPro: (show, reason = 'design') =>
    set({ showUpgradeToPro: show, upgradeReason: reason }),
  setShowValueReveal: (show) => set({ showValueReveal: show }),

  clearTopicCompletion: () => {
    const sessionId = get().currentSession?.id;
    if (sessionId) {
      // Explicit "Review Later" — keep the card dismissed across reloads
      localStorage.setItem(completionDismissedKey(sessionId), '1');
    }
    set({ topicCompletionData: null, exercisePerformance: { correct: 0, total: 0 } });
  },

  clearDesignSaveFailed: () => set({ designSaveFailed: false }),

  recordExerciseResult: (correct: boolean) => {
    const session = get().currentSession;
    set((state) => ({
      exercisePerformance: {
        correct: state.exercisePerformance.correct + (correct ? 1 : 0),
        total: state.exercisePerformance.total + 1,
      },
    }));
    // Persist exercise result to backend so XP is real and completion can be validated
    if (session?.id && session.mode === 'LEARN') {
      learnService.recordExerciseResult(session.id, correct, correct ? 5 : 0).catch(() => {});
      useArchieStore.getState().setMood(correct ? 'proud' : 'encouraging', 2800);
    }
  },

  clearCurrentSession: () => {
    set({
      currentSession: null,
      messages: [],
      currentDesign: null,
      streamingContent: '',
      isStreaming: false,
      abortController: null,
      lastUsage: null,
      topicCompletionData: null,
      exercisePerformance: { correct: 0, total: 0 },
      designSaveFailed: false,
    });
  },
}));
