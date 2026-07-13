import { useCallback } from 'react';
import { useJuice } from './useJuice';
import { writeSpotlightVars } from '@/lib/spotlight';

/**
 * Returns an `onPointerMove` handler that makes a descendant `<SpotlightOverlay>`
 * follow the cursor. No-op under reduced motion (overlay stays centered).
 */
export function useSpotlightMove() {
  const { reduced } = useJuice();
  return useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reduced) return;
      writeSpotlightVars(e.currentTarget, e.clientX, e.clientY);
    },
    [reduced],
  );
}
