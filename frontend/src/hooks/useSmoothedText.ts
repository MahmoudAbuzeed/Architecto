import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly reveals streaming text character-by-character using RAF,
 * creating a typewriter-like effect instead of abrupt chunk jumps.
 *
 * @param target  — the full accumulated streaming content (grows over time)
 * @param active  — whether streaming is in progress
 * @param speed   — characters to reveal per frame (~60fps). Default 3 ≈ 180 chars/s.
 */
export function useSmoothedText(target: string, active: boolean, speed = 3): string {
  const [displayed, setDisplayed] = useState('');
  const lenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef(target);

  // Always keep targetRef up to date (avoids stale closure in RAF loop)
  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    if (!active) {
      // Stream finished — reset immediately
      lenRef.current = 0;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplayed('');
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    const tick = () => {
      const t = targetRef.current;
      const cur = lenRef.current;

      if (cur < t.length) {
        // Adaptive speed: reveal faster when far behind to prevent lag build-up
        const behind = t.length - cur;
        const chars = behind > 80 ? Math.min(behind, 40) : speed;
        const next = Math.min(cur + chars, t.length);
        lenRef.current = next;
        setDisplayed(t.slice(0, next));
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, speed]);

  return displayed;
}
