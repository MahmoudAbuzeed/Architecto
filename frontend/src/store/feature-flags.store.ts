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
    if (!loaded) return false; // Block access until flags are loaded
    return flags[key] ?? false;
  },
}));
