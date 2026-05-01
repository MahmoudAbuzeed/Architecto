import { ScreeningContext } from './screening-context';
import type { ScreeningWorkspaceCtx } from './useScreeningWorkspace';

export function ScreeningProvider({
  value, children,
}: { value: ScreeningWorkspaceCtx; children: React.ReactNode }) {
  return <ScreeningContext.Provider value={value}>{children}</ScreeningContext.Provider>;
}
