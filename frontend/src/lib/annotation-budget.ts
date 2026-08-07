import { createContext } from 'react';

/**
 * Per-message budget for rough-notation key-term underlines (see
 * KeyTermHighlight.tsx) so a bold-heavy lesson message doesn't turn into
 * scribble soup — the first N bold terms in document order win (sibling
 * effects run in tree order).
 */
const MAX_HIGHLIGHTS_PER_MESSAGE = 3;

export interface AnnotationBudget {
  claim: () => boolean;
  /** Refund a claim on unmount — REQUIRED so StrictMode's dev double-mount
   *  (mount → cleanup → mount) doesn't permanently burn the budget. */
  release: () => void;
}

export const AnnotationBudgetContext = createContext<AnnotationBudget | null>(
  null,
);

export function createAnnotationBudget(
  max = MAX_HIGHLIGHTS_PER_MESSAGE,
): AnnotationBudget {
  let used = 0;
  return {
    claim: () => (used < max ? (used++, true) : false),
    release: () => {
      used = Math.max(0, used - 1);
    },
  };
}
