import { create } from 'zustand';
import api from '@/services/api';

interface FeatureFlag {
  key: string;
  enabled: boolean;
  label: string;
  category: string;
}

interface FeatureFlagState {
  flags: Record<string, boolean>;
  rawFlags: FeatureFlag[];
  loaded: boolean;
  fetchFlags: () => Promise<void>;
  isEnabled: (key: string) => boolean;
}

export const useFeatureFlagStore = create<FeatureFlagState>((set, get) => ({
  flags: {},
  rawFlags: [],
  loaded: false,

  fetchFlags: async () => {
    try {
      const { data } = await api.get<FeatureFlag[]>('/feature-flags');
      const flags: Record<string, boolean> = {};
      for (const f of data) {
        flags[f.key] = f.enabled;
      }
      set({ flags, rawFlags: data, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },

  isEnabled: (key: string) => {
    const { flags, loaded } = get();
    // If flags haven't loaded yet, default to true to avoid flicker
    if (!loaded) return true;
    // If the flag exists in the DB, use its value; otherwise default to false
    return flags[key] ?? false;
  },
}));
