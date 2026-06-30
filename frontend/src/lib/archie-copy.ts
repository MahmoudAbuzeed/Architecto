import { useSettingsStore } from '@/store/settings.store';

/**
 * Archie-voiced microcopy for empty / error / success states. Two registers:
 * `full` (a little personality) and `minimal` (plain), switched by the user's
 * `archieChatter` setting. Keep it warm and dry — never cute at genuine-failure
 * moments. Use `archieCopy(key)` for a one-off string.
 */
type CopyKey =
  | 'flashcardsEmpty'
  | 'flashcardsLoading'
  | 'streamError'
  | 'noChallenges'
  | 'noQuiz';

const FULL: Record<CopyKey, string> = {
  flashcardsEmpty: "No cards for this one yet — finish the lesson and I'll cut you a deck.",
  flashcardsLoading: 'Shuffling the deck…',
  streamError: 'Lost my train of thought for a second. Give it another go?',
  noChallenges: 'No code drills here — this one’s a thinking lesson.',
  noQuiz: 'No quiz on this topic — the lesson itself keeps you honest.',
};

const MINIMAL: Record<CopyKey, string> = {
  flashcardsEmpty: 'No flashcards for this topic.',
  flashcardsLoading: 'Loading…',
  streamError: 'Something went wrong. Please try again.',
  noChallenges: 'No challenges for this topic.',
  noQuiz: 'No quiz for this topic.',
};

export function archieCopy(key: CopyKey): string {
  const minimal = useSettingsStore.getState().archieChatter === 'minimal';
  return (minimal ? MINIMAL : FULL)[key];
}
