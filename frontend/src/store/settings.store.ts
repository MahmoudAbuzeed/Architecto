import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * Learn-experience preferences (delight + accessibility).
 * Persisted to localStorage so a learner's choice survives reloads.
 */
interface SettingsState {
  /** User opt-in override for reduced motion (on top of the OS-level media query). */
  reduceMotion: boolean;
  /** Show the reactive Archie avatar in the lesson view. */
  archieEnabled: boolean;
  /** How chatty Archie's microcopy/personality is. */
  archieChatter: 'full' | 'minimal';

  setReduceMotion: (v: boolean) => void;
  toggleReduceMotion: () => void;
  setArchieEnabled: (v: boolean) => void;
  toggleArchie: () => void;
  setArchieChatter: (v: 'full' | 'minimal') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      reduceMotion: false,
      archieEnabled: true,
      archieChatter: 'full',

      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
      toggleReduceMotion: () =>
        set((s) => ({ reduceMotion: !s.reduceMotion })),
      setArchieEnabled: (archieEnabled) => set({ archieEnabled }),
      toggleArchie: () => set((s) => ({ archieEnabled: !s.archieEnabled })),
      setArchieChatter: (archieChatter) => set({ archieChatter }),
    }),
    {
      name: 'architecto-learn-settings',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
