import {
  fireTopicComplete,
  fireMiniCelebration,
  fireStreakCelebration,
} from './confetti';
import { useSettingsStore } from '../store/settings.store';

/**
 * Tiered celebration economy. Research finding: dopamine tracks *surprise/scarcity*,
 * not frequency — confetti on every correct answer becomes noise and erodes trust
 * in a serious tool. So routine wins get a quiet tactile "pop" (handled inline by
 * the component via `useJuice`), and confetti is reserved for genuine milestones.
 *
 *  - micro   → per correct answer. NO confetti (the answer tile pops + flashes instead).
 *  - medium  → a notable win (a generated design, a small streak bump). One small burst.
 *  - major   → a real milestone (topic complete, branch unlocked, assessment passed). Full burst.
 *  - streak  → a streak milestone. Side-rain.
 *
 * All tiers honor the in-app "Reduce animations" toggle here, and the underlying
 * confetti helpers additionally honor the OS `prefers-reduced-motion` query.
 */
export type CelebrationTier = 'micro' | 'medium' | 'major' | 'streak';

export function celebrate(tier: CelebrationTier): void {
  // micro is intentionally confetti-free regardless of settings.
  if (tier === 'micro') return;
  if (useSettingsStore.getState().reduceMotion) return;

  switch (tier) {
    case 'medium':
      fireMiniCelebration();
      return;
    case 'major':
      fireTopicComplete();
      return;
    case 'streak':
      fireStreakCelebration();
      return;
  }
}
