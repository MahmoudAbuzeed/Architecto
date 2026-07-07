import type { LearnCategorySlug } from './topics.config';

/**
 * Capstone projects — the top of the curriculum.
 *
 * A capstone bundles several related topics and, once the learner has completed
 * all of them, unlocks a portfolio-grade build: it launches a (Phase-2) design
 * challenge that integrates everything the topics taught. This is the payoff of
 * the "learn it, then build it" loop — proof you can combine the pieces.
 *
 * Static config keyed by category (same pattern as topics/prerequisites), so it
 * ships without a migration. `challengeId` references a DESIGN_CHALLENGES entry.
 */
export interface Capstone {
  /** Stable slug. */
  id: string;
  title: string;
  description: string;
  category: LearnCategorySlug;
  /** Member topics — completing all of them unlocks the build. */
  topicSlugs: string[];
  /** The design challenge launched as the capstone build. */
  challengeId: string;
}

export const CAPSTONES: Capstone[] = [
  {
    id: 'capstone-high-scale-read-platform',
    title: 'Capstone: High-scale read platform',
    description:
      'Combine scaling, load balancing, caching, CDN, and sharding to design a read-heavy platform that serves millions — a real portfolio piece.',
    category: 'SYSTEM_DESIGN',
    topicSlugs: [
      'scalability-basics',
      'load-balancing',
      'caching-fundamentals',
      'cdn-content-delivery',
      'database-sharding-replication',
    ],
    challengeId: 'news-feed-system',
  },
  {
    id: 'capstone-event-driven-systems',
    title: 'Capstone: Event-driven system',
    description:
      'Bring together queues, event-driven architecture, distributed transactions, and API gateways to design a fully event-driven platform.',
    category: 'SYSTEM_DESIGN',
    topicSlugs: [
      'message-queues',
      'event-driven-architecture',
      'distributed-transactions',
      'api-gateway-patterns',
    ],
    challengeId: 'event-driven-ride-hailing',
  },
  {
    id: 'capstone-resilient-distributed-system',
    title: 'Capstone: Resilient distributed system',
    description:
      'Apply CAP, sharding/replication, consensus, multi-region, and disaster recovery to design a system that survives a full region outage.',
    category: 'SYSTEM_DESIGN',
    topicSlugs: [
      'cap-theorem',
      'database-sharding-replication',
      'distributed-consensus',
      'multi-region-architecture',
      'disaster-recovery-ha',
    ],
    challengeId: 'multi-region-failover',
  },
];

/** Capstones whose category matches. */
export function getCapstonesForCategory(
  category: LearnCategorySlug,
): Capstone[] {
  return CAPSTONES.filter((c) => c.category === category);
}

/** Find a capstone by id. */
export function getCapstoneById(id: string): Capstone | undefined {
  return CAPSTONES.find((c) => c.id === id);
}
