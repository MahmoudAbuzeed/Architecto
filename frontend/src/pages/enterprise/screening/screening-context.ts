import { createContext, useContext } from 'react';
import type { ScreeningWorkspaceCtx } from './useScreeningWorkspace';

export const ScreeningContext = createContext<ScreeningWorkspaceCtx | null>(null);

export function useScreening(): ScreeningWorkspaceCtx {
  const ctx = useContext(ScreeningContext);
  if (!ctx) throw new Error('useScreening must be used within a ScreeningProvider');
  return ctx;
}

export function useScreeningTeamId(): string | null {
  return useScreening().teamId;
}
