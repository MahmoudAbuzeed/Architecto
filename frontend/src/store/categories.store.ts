import { create } from 'zustand';
import { learnService } from '@/services/learn.service';
import type { CategoryBranchResponse, LearnCategory } from '@/types';

interface CategoriesState {
  branches: CategoryBranchResponse[];
  labels: Record<string, string>;
  isLoaded: boolean;
  isLoading: boolean;
  fetchCategories: () => Promise<void>;
  /** Force re-fetch (e.g. after subscription upgrade or track change) */
  invalidate: () => void;
}

export const useCategoriesStore = create<CategoriesState>((set, get) => ({
  branches: [],
  labels: {},
  isLoaded: false,
  isLoading: false,
  fetchCategories: async () => {
    if (get().isLoaded || get().isLoading) return;
    set({ isLoading: true });
    try {
      const data = await learnService.getCategories();
      const labels: Record<string, string> = { ALL: 'All Categories' };
      for (const branch of data.branches) {
        for (const cat of branch.categories) {
          labels[cat.slug] = cat.name;
        }
      }
      set({ branches: data.branches, labels, isLoaded: true, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
  invalidate: () => {
    set({ isLoaded: false, branches: [], labels: {} });
  },
}));

/** Get all valid (non-locked) category slugs from the loaded branches */
export function getValidCategories(branches: CategoryBranchResponse[]): LearnCategory[] {
  return branches.flatMap((b) => b.categories.map((c) => c.slug));
}
