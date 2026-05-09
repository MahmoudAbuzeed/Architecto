import type { ChipTone } from './StatusChip';

// Pre-mapped tones for common entity types
export function statusToTone(status: string): ChipTone {
  const s = status.toLowerCase();
  if (['active', 'completed', 'accepted', 'approved', 'success', 'resolved'].includes(s)) return 'green';
  if (['cancelled', 'rejected', 'failed', 'banned', 'wrong_answer', 'spam'].includes(s)) return 'red';
  if (['past_due', 'pending_review', 'paused', 'draft'].includes(s)) return 'amber';
  if (['interviewing', 'in_progress', 'in_review', 'running', 'evaluating', 'cv_review'].includes(s))
    return 'blue';
  if (['expired', 'deprecated'].includes(s)) return 'neutral';
  return 'neutral';
}

export function levelToTone(level: string): ChipTone {
  const l = level.toUpperCase();
  if (l === 'BEGINNER') return 'green';
  if (l === 'INTERMEDIATE') return 'blue';
  if (l === 'ADVANCED') return 'purple';
  return 'neutral';
}

export function difficultyToTone(diff: string): ChipTone {
  const d = diff.toLowerCase();
  if (d === 'easy') return 'green';
  if (d === 'medium' || d === 'mid_level') return 'amber';
  if (d === 'hard') return 'red';
  return 'neutral';
}
