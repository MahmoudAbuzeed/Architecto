import { create } from 'zustand';

/**
 * Archie's emotional state — a tiny mood bus the reactive avatar subscribes to.
 * "thinking" is derived from the chat stream in the component; the transient
 * moods below are pushed from events (answer correct/wrong, topic complete,
 * lesson start) and auto-revert to idle.
 */
export type ArchieMood =
  | 'idle'
  | 'thinking'
  | 'celebrating'
  | 'encouraging'
  | 'proud'
  | 'curious';

interface ArchieState {
  mood: ArchieMood;
  setMood: (mood: ArchieMood, autoRevertMs?: number) => void;
}

let revertTimer: ReturnType<typeof setTimeout> | null = null;

export const useArchieStore = create<ArchieState>((set) => ({
  mood: 'idle',
  setMood: (mood, autoRevertMs) => {
    if (revertTimer) {
      clearTimeout(revertTimer);
      revertTimer = null;
    }
    set({ mood });
    if (autoRevertMs && mood !== 'idle') {
      revertTimer = setTimeout(() => set({ mood: 'idle' }), autoRevertMs);
    }
  },
}));
