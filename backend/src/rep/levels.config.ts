// Mobile leveling ladder. Levels are computed from the SUM of xp across all
// LearnerProfile rows, so web activity and mobile reps feed the same number.
// A data-driven table (not a formula) so product can retune thresholds and
// names without a migration; names climb the same architecture the user is
// learning to design.

export interface RepLevel {
  level: number;
  name: string;
  cumulativeXp: number;
}

export const LEVELS: RepLevel[] = [
  { level: 1, name: 'Breadboard', cumulativeXp: 0 },
  { level: 2, name: 'Single Server', cumulativeXp: 250 },
  { level: 3, name: 'Load Balancer', cumulativeXp: 750 },
  { level: 4, name: 'Cache Layer', cumulativeXp: 1500 },
  { level: 5, name: 'CDN', cumulativeXp: 2500 },
  { level: 6, name: 'Message Queue', cumulativeXp: 4000 },
  { level: 7, name: 'Database Shard', cumulativeXp: 6000 },
  { level: 8, name: 'Microservice', cumulativeXp: 8500 },
  { level: 9, name: 'Service Mesh', cumulativeXp: 12000 },
  { level: 10, name: 'Multi-Region', cumulativeXp: 16500 },
  { level: 11, name: 'Distributed System', cumulativeXp: 22000 },
  { level: 12, name: 'Planet-Scale', cumulativeXp: 30000 },
];

export interface LevelProgress {
  level: number;
  levelName: string;
  /** Total XP accumulated (absolute, not per-level). */
  totalXp: number;
  /** XP floor of the current level (absolute). */
  currentLevelXp: number;
  /** XP threshold of the next level (absolute), null at the top level. */
  nextLevelXp: number | null;
}

export function levelProgress(totalXp: number): LevelProgress {
  const xp = Math.max(0, Math.floor(totalXp));
  let current = LEVELS[0];
  for (const l of LEVELS) {
    if (xp >= l.cumulativeXp) current = l;
    else break;
  }
  const next = LEVELS.find((l) => l.level === current.level + 1) ?? null;
  return {
    level: current.level,
    levelName: current.name,
    totalXp: xp,
    currentLevelXp: current.cumulativeXp,
    nextLevelXp: next?.cumulativeXp ?? null,
  };
}
