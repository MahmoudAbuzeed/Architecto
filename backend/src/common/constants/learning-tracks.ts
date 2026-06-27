import { LearningTrack } from '@prisma/client';

/**
 * Maps each LearningTrack to the CATEGORY_BRANCHES slugs
 * whose categories should be visible to the user.
 */
export const TRACK_TO_BRANCHES: Record<LearningTrack, string[]> = {
  SYSTEM_DESIGN: ['architecture'],
  WEB_DEVELOPMENT: ['web-dev'],
  MOBILE_DEVELOPMENT: ['mobile-dev'],
  DATA_AI: ['data-ai'],
  INFRASTRUCTURE: ['infrastructure'],
  QUALITY_TESTING: ['quality'],
  AGILE_PROCESS: ['agile'],
  PRODUCT_MANAGEMENT: ['product'],
  UX_DESIGN: ['ux-design'],
  FUNDAMENTALS: ['fundamentals'],
};

/**
 * Every user also gets the 'fundamentals' branch as a bonus
 * (algorithms, data structures, etc. are universally useful).
 */
export const UNIVERSAL_BRANCHES = ['fundamentals'];

/**
 * The set of branch slugs a user may access given their tracks. Single source
 * of truth shared by the catalogue filter (learn.controller getCategories) and
 * the topic-start gate (learn.service startTopic) so the two can't drift.
 * Always includes the universal branches.
 */
export function getAllowedBranchesForTracks(
  tracks: LearningTrack[],
): Set<string> {
  const allowed = new Set<string>(UNIVERSAL_BRANCHES);
  for (const track of tracks) {
    for (const branch of TRACK_TO_BRANCHES[track] ?? []) {
      allowed.add(branch);
    }
  }
  return allowed;
}
