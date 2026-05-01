import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type RecommendationFilter = 'YES' | 'MAYBE' | 'NO' | 'ANY';

type State = {
  stageFilter: string | null;
  blueprintFilter: string | null;
  recommendationFilter: RecommendationFilter;
  cvScoreMin: number;
  search: string;
  drawerCandidateId: string | null;
  triageRailCollapsed: boolean;
  scoringId: string | null;
};

type Actions = {
  setStageFilter: (s: string | null) => void;
  setBlueprintFilter: (id: string | null) => void;
  setRecommendationFilter: (r: RecommendationFilter) => void;
  setCvScoreMin: (n: number) => void;
  setSearch: (q: string) => void;
  openDrawer: (candidateId: string) => void;
  closeDrawer: () => void;
  toggleTriageRail: () => void;
  setScoringId: (id: string | null) => void;
  resetFilters: () => void;
};

const initial: State = {
  stageFilter: null,
  blueprintFilter: null,
  recommendationFilter: 'ANY',
  cvScoreMin: 0,
  search: '',
  drawerCandidateId: null,
  triageRailCollapsed: false,
  scoringId: null,
};

export const useTriageStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initial,
      setStageFilter: (stageFilter) => set({ stageFilter }),
      setBlueprintFilter: (blueprintFilter) => set({ blueprintFilter }),
      setRecommendationFilter: (recommendationFilter) => set({ recommendationFilter }),
      setCvScoreMin: (cvScoreMin) => set({ cvScoreMin }),
      setSearch: (search) => set({ search }),
      openDrawer: (drawerCandidateId) => set({ drawerCandidateId }),
      closeDrawer: () => set({ drawerCandidateId: null }),
      toggleTriageRail: () => set((s) => ({ triageRailCollapsed: !s.triageRailCollapsed })),
      setScoringId: (scoringId) => set({ scoringId }),
      resetFilters: () => set({ stageFilter: null, recommendationFilter: 'ANY', cvScoreMin: 0, search: '' }),
    }),
    {
      name: 'screening-triage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({
        triageRailCollapsed: s.triageRailCollapsed,
        blueprintFilter: s.blueprintFilter,
      }),
    },
  ),
);
