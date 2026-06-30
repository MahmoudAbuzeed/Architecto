import { useReducedMotion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { useSettingsStore } from '../store/settings.store';

/**
 * Single source of truth for "juice" (spring physics + celebratory motion) that
 * respects motion preferences. Funnels BOTH the OS `prefers-reduced-motion`
 * media query AND the in-app "Reduce animations" toggle through one guard, so
 * no new effect can bypass accessibility.
 *
 * Under reduced motion, the tactile values collapse to no-ops (and callers
 * should fall back to a static affordance — e.g. a red border instead of a shake).
 */
export interface JuiceKit {
  /** True when motion should be suppressed (OS preference OR in-app toggle). */
  reduced: boolean;
  /** Standard tactile spring used across Learn interactions. */
  spring: Transition;
  /** `whileTap` value for pressable elements. */
  tap: { scale: number } | Record<string, never>;
  /** `animate` target for a correct-answer pop. */
  pop: { scale: number[] } | Record<string, never>;
  /** `animate` target for a wrong-answer shake. */
  shake: { x: number[] } | Record<string, never>;
  /** Transition to use with `pop`. */
  popTransition: Transition;
  /** Transition to use with `shake`. */
  shakeTransition: Transition;
}

const SPRING: Transition = { type: 'spring', stiffness: 400, damping: 25 };

export function useJuice(): JuiceKit {
  const osReduced = useReducedMotion();
  const appReduced = useSettingsStore((s) => s.reduceMotion);
  const reduced = Boolean(osReduced) || appReduced;

  return {
    reduced,
    spring: reduced ? { duration: 0 } : SPRING,
    tap: reduced ? {} : { scale: 0.96 },
    pop: reduced ? {} : { scale: [1, 1.06, 1] },
    shake: reduced ? {} : { x: [0, -6, 6, -4, 4, 0] },
    popTransition: reduced ? { duration: 0 } : SPRING,
    shakeTransition: reduced ? { duration: 0 } : { duration: 0.4 },
  };
}
