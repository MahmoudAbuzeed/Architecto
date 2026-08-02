import { create } from 'zustand';
import { walkthroughService } from '../services/walkthrough.service';
import type {
  WalkthroughAskLog,
  WalkthroughAudience,
  WalkthroughStep,
  WalkthroughSession,
} from '../types/walkthrough';

export type WalkthroughStatus =
  | 'idle'
  | 'loading'
  | 'streaming'
  | 'playing'
  | 'paused'
  | 'checkpoint'
  | 'completed'
  | 'error';

interface CheckpointFeedback {
  stepIndex: number;
  selectedIndex: number;
  correct: boolean;
  correctIndex: number;
  explanation: string;
}

interface AskState {
  isOpen: boolean;
  /** The draft question the user is currently typing or dictating. */
  draft: string;
  /** The question being answered right now (captured at submit time). */
  pendingQuestion: string;
  /** The streaming answer for the pending question. */
  streamingAnswer: string;
  isStreaming: boolean;
  error: string | null;
  /** The stepIndex the panel is anchored to (the step the user paused on). */
  anchoredStepIndex: number | null;
  /** All Q&A for the current walkthrough, keyed by stepIndex at display time. */
  history: WalkthroughAskLog[];
}

interface WalkthroughState {
  sessionId: string | null;
  topicSlug: string | null;
  audience: WalkthroughAudience | null;
  language: string;
  title: string;
  status: WalkthroughStatus;
  errorMessage: string | null;
  steps: WalkthroughStep[];
  currentStepIndex: number;
  isGenerationDone: boolean;
  creditsRemaining: number | null;
  checkpointFeedback: CheckpointFeedback | null;
  /** Steps whose checkpoint has already been answered in this session — used
   * to suppress the overlay when the user navigates back to a past step. */
  resolvedCheckpoints: number[];
  ask: AskState;

  initialize: (sessionId: string) => Promise<void>;
  ingestEvent: (event:
    | { type: 'step'; step: WalkthroughStep }
    | { type: 'done'; totalSteps: number; creditsRemaining: number }
    | { type: 'error'; message: string }
  ) => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  replayCurrent: () => void;
  /** Called when TTS finishes reading the current step. Decides whether to
   * auto-advance, pause for a checkpoint, or stop if at the end. */
  onNarrationEnd: () => void;
  submitCheckpoint: (selectedIndex: number) => Promise<void>;
  acknowledgeCheckpoint: () => void;
  openAsk: () => void;
  closeAsk: () => void;
  setAskDraft: (q: string) => void;
  appendAskDraft: (fragment: string) => void;
  submitAsk: () => void;
  cancelAsk: () => void;
  reset: () => void;
}

const emptyAsk: AskState = {
  isOpen: false,
  draft: '',
  pendingQuestion: '',
  streamingAnswer: '',
  isStreaming: false,
  error: null,
  anchoredStepIndex: null,
  history: [],
};

const initialState = {
  sessionId: null,
  topicSlug: null,
  audience: null,
  language: 'en-US',
  title: '',
  status: 'idle' as WalkthroughStatus,
  errorMessage: null,
  steps: [] as WalkthroughStep[],
  currentStepIndex: 0,
  isGenerationDone: false,
  creditsRemaining: null,
  checkpointFeedback: null,
  resolvedCheckpoints: [] as number[],
  ask: { ...emptyAsk },
};

// Single in-flight abort controller for the current ask. Kept outside the
// store so Zustand doesn't try to serialize it.
let askController: AbortController | null = null;

export const useWalkthroughStore = create<WalkthroughState>((set, get) => ({
  ...initialState,

  async initialize(sessionId) {
    set({
      ...initialState,
      sessionId,
      status: 'loading',
    });
    try {
      const session: WalkthroughSession = await walkthroughService.getSession(sessionId);
      const hasSteps = session.steps.length > 0;
      const isTerminal =
        session.status === 'completed' || session.status === 'failed';
      // Map the persisted status to a UI status. A completed session — or a
      // failed/interrupted one that still has steps — is watchable, so play it
      // from what we have and never reopen the stream. A failed session with no
      // steps is a true dead-end → show the error screen (previously this fell
      // into 'streaming', leaving an empty shell that useWalkthroughStream
      // refused to reopen because isGenerationDone short-circuits it). Only a
      // live 'generating' session opens the stream.
      let uiStatus: WalkthroughStatus;
      let errorMessage: string | null = null;
      if (session.status === 'completed' || (session.status === 'failed' && hasSteps)) {
        uiStatus = 'playing';
      } else if (session.status === 'failed') {
        uiStatus = 'error';
        errorMessage =
          'This walkthrough could not be generated. Please start a new one.';
      } else {
        uiStatus = 'streaming';
      }
      set({
        topicSlug: session.topicSlug,
        audience: session.audience,
        language: session.language || 'en-US',
        title: session.title,
        steps: session.steps,
        isGenerationDone: isTerminal,
        status: uiStatus,
        errorMessage,
        // Carry forward checkpoint answers persisted from a prior session so
        // we don't re-pose questions the user already answered.
        resolvedCheckpoints: session.attempts.map((a) => a.stepIndex),
        // Hydrate the ask history from persisted logs so the Q&A the user had
        // in a previous sitting is still visible when they return.
        ask: {
          ...emptyAsk,
          history: session.askLogs ?? [],
        },
      });
    } catch (err) {
      set({
        status: 'error',
        errorMessage: (err as Error).message || 'Failed to load walkthrough',
      });
    }
  },

  ingestEvent(event) {
    if (event.type === 'step') {
      const state = get();
      // Dedupe by stepIndex
      if (state.steps.some((s) => s.stepIndex === event.step.stepIndex)) return;
      const nextSteps = [...state.steps, event.step].sort((a, b) => a.stepIndex - b.stepIndex);
      set({ steps: nextSteps });
      // If this is the first step and we weren't already playing, start playback.
      if (state.status === 'streaming' && nextSteps.length === 1) {
        set({ status: 'playing', currentStepIndex: 0 });
      }
    } else if (event.type === 'done') {
      set({
        isGenerationDone: true,
        creditsRemaining: event.creditsRemaining,
      });
    } else if (event.type === 'error') {
      const state = get();
      // Platform AI outage → raise the app-wide banner regardless (lazy import
      // avoids a static store cycle), so the outage reads consistently app-wide.
      if ((event as { code?: string }).code === 'AI_UNAVAILABLE') {
        void import('./chat.store').then(({ useChatStore }) =>
          useChatStore.getState().setAiOutage(true),
        );
      }
      // If steps already streamed in, an error mid/post-generation (a deploy that
      // cut the stream, a network blip, the backend's interrupted-session guard)
      // shouldn't nuke the page to a dead-end — keep the partial walkthrough and
      // let the user watch what exists. Otherwise fall through to the full-page
      // error, which is the honest state when nothing was generated.
      if (state.steps.length > 0) {
        set({
          isGenerationDone: true,
          status:
            state.status === 'streaming' || state.status === 'loading'
              ? 'playing'
              : state.status,
        });
        void import('../lib/toast').then(({ toast }) =>
          toast.info(
            'This walkthrough was interrupted — showing the steps generated so far.',
          ),
        );
        return;
      }
      set({ status: 'error', errorMessage: event.message });
    }
  },

  play() {
    const { status } = get();
    if (status === 'paused' || status === 'streaming') {
      set({ status: 'playing' });
    }
  },

  pause() {
    const { status } = get();
    if (status === 'playing') {
      set({ status: 'paused' });
    }
  },

  next() {
    const { currentStepIndex, steps, isGenerationDone } = get();
    const nextIdx = currentStepIndex + 1;
    if (nextIdx < steps.length) {
      // Manual skip bypasses the checkpoint gate — if the user clicks Next,
      // they get to move on whether or not they answered.
      set({
        currentStepIndex: nextIdx,
        status: 'playing',
        checkpointFeedback: null,
      });
      return;
    }
    if (isGenerationDone) {
      set({ status: 'completed' });
    }
    // else: waiting for more steps to arrive via stream — stay paused.
  },

  onNarrationEnd() {
    const state = get();
    if (state.status !== 'playing') return;
    const currentStep = state.steps[state.currentStepIndex];
    if (!currentStep) return;

    // If the current step has an unresolved checkpoint, pause and present it.
    if (
      currentStep.checkpoint &&
      !state.resolvedCheckpoints.includes(currentStep.stepIndex)
    ) {
      set({ status: 'checkpoint' });
      return;
    }

    // Otherwise fall through to the default next-step behavior.
    const nextIdx = state.currentStepIndex + 1;
    if (nextIdx < state.steps.length) {
      set({
        currentStepIndex: nextIdx,
        status: 'playing',
        checkpointFeedback: null,
      });
      return;
    }
    if (state.isGenerationDone) {
      set({ status: 'completed' });
    } else {
      // Waiting for more steps to stream in — sit idle.
      set({ status: 'paused' });
    }
  },

  prev() {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({
        currentStepIndex: currentStepIndex - 1,
        status: 'playing',
        checkpointFeedback: null,
      });
    }
  },

  replayCurrent() {
    // Force React to re-render by toggling status.
    set({ status: 'playing', checkpointFeedback: null });
  },

  async submitCheckpoint(selectedIndex) {
    const { sessionId, currentStepIndex, steps } = get();
    if (!sessionId) return;
    const step = steps[currentStepIndex];
    const stepIndex = step?.stepIndex ?? currentStepIndex;
    try {
      const result = await walkthroughService.submitCheckpoint(
        sessionId,
        stepIndex,
        selectedIndex,
      );
      const state = get();
      set({
        checkpointFeedback: {
          stepIndex,
          selectedIndex,
          correct: result.correct,
          correctIndex: result.correctIndex,
          explanation: result.explanation,
        },
        resolvedCheckpoints: state.resolvedCheckpoints.includes(stepIndex)
          ? state.resolvedCheckpoints
          : [...state.resolvedCheckpoints, stepIndex],
      });
    } catch (err) {
      set({
        errorMessage: (err as Error).message || 'Failed to submit checkpoint',
      });
    }
  },

  acknowledgeCheckpoint() {
    const state = get();
    const nextIdx = state.currentStepIndex + 1;
    if (nextIdx < state.steps.length) {
      set({
        checkpointFeedback: null,
        currentStepIndex: nextIdx,
        status: 'playing',
      });
      return;
    }
    if (state.isGenerationDone) {
      set({ checkpointFeedback: null, status: 'completed' });
    } else {
      set({ checkpointFeedback: null, status: 'paused' });
    }
  },

  openAsk() {
    const state = get();
    const currentStep = state.steps[state.currentStepIndex];
    if (!currentStep) return;
    // Pause playback so the TTS effect stops; the user manually plays again
    // after closing the ask panel. Preserve history across open/close.
    set({
      status: state.status === 'playing' ? 'paused' : state.status,
      ask: {
        ...state.ask,
        isOpen: true,
        draft: '',
        pendingQuestion: '',
        streamingAnswer: '',
        isStreaming: false,
        error: null,
        anchoredStepIndex: currentStep.stepIndex,
      },
    });
  },

  closeAsk() {
    if (askController) {
      askController.abort();
      askController = null;
    }
    // Keep the history; just hide the panel and discard any in-flight state.
    set((state) => ({
      ask: {
        ...state.ask,
        isOpen: false,
        draft: '',
        pendingQuestion: '',
        streamingAnswer: '',
        isStreaming: false,
        error: null,
        anchoredStepIndex: null,
      },
    }));
  },

  setAskDraft(q) {
    set((state) => ({ ask: { ...state.ask, draft: q, error: null } }));
  },

  appendAskDraft(fragment) {
    set((state) => ({
      ask: {
        ...state.ask,
        draft: state.ask.draft ? `${state.ask.draft} ${fragment}`.trim() : fragment,
        error: null,
      },
    }));
  },

  submitAsk() {
    const state = get();
    const { sessionId, ask } = state;
    const stepIndex = ask.anchoredStepIndex;
    const question = ask.draft.trim();
    if (!sessionId || stepIndex === null || question.length < 2) return;
    if (ask.isStreaming) return;

    // Abort any prior in-flight ask before starting a new one.
    if (askController) {
      askController.abort();
      askController = null;
    }

    set({
      ask: {
        ...ask,
        draft: '',
        pendingQuestion: question,
        streamingAnswer: '',
        error: null,
        isStreaming: true,
      },
    });

    askController = walkthroughService.askAboutStep(
      sessionId,
      stepIndex,
      question,
      (event) => {
        if (event.type === 'chunk') {
          set((s) => ({
            ask: { ...s.ask, streamingAnswer: s.ask.streamingAnswer + event.content },
          }));
        } else if (event.type === 'done') {
          set((s) => {
            const answer = s.ask.streamingAnswer.trim();
            const newLog: WalkthroughAskLog = {
              id: event.logId,
              stepIndex: stepIndex,
              question,
              answer,
              createdAt: event.createdAt,
            };
            return {
              ask: {
                ...s.ask,
                isStreaming: false,
                pendingQuestion: '',
                streamingAnswer: '',
                history: [...s.ask.history, newLog],
              },
              creditsRemaining: event.creditsRemaining,
            };
          });
          askController = null;
        } else if (event.type === 'error') {
          set((s) => ({
            ask: {
              ...s.ask,
              isStreaming: false,
              pendingQuestion: '',
              streamingAnswer: '',
              error: event.message,
            },
          }));
          askController = null;
        }
      },
      (message) => {
        set((s) => ({
          ask: {
            ...s.ask,
            isStreaming: false,
            pendingQuestion: '',
            streamingAnswer: '',
            error: message,
          },
        }));
        askController = null;
      },
    );
  },

  cancelAsk() {
    if (askController) {
      askController.abort();
      askController = null;
    }
    set((state) => ({
      ask: {
        ...state.ask,
        isStreaming: false,
        pendingQuestion: '',
        streamingAnswer: '',
      },
    }));
  },

  reset() {
    if (askController) {
      askController.abort();
      askController = null;
    }
    set({ ...initialState, ask: { ...emptyAsk } });
  },
}));
