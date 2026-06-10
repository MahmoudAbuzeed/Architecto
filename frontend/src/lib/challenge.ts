import type { SuggestedChallenge } from '@/services/learn.service';

/**
 * Compose the seed message for a Design session launched from a practice
 * challenge: the scenario prompt plus the rubric, so the AI architect (and the
 * later rubric-aware scorer) explicitly cover every requirement the learner
 * will be evaluated on. Mirrors `buildChallengeSeedPrompt` on the backend.
 */
export function buildChallengeSeedPrompt(challenge: SuggestedChallenge): string {
  if (!challenge.rubric?.length) return challenge.prompt;
  const requirements = challenge.rubric.map((r) => `- ${r}`).join('\n');
  return `${challenge.prompt}\n\nYour design will be evaluated on:\n${requirements}`;
}
