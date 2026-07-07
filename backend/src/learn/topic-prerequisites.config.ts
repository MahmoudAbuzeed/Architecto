/**
 * Topic prerequisites — the curriculum dependency graph.
 *
 * Kept as static config metadata keyed by topic slug (the same slugs seeded
 * into the `LearnTopic` table) rather than a DB column, so it ships without a
 * migration and stays version-controlled alongside the topic catalogue.
 *
 * A topic is "unlocked" only once every prerequisite slug has been completed.
 * Categories without entries here have no prerequisite gating (unchanged
 * behaviour). Today the System Design flagship track is fully mapped; other
 * tracks can be filled in incrementally.
 */
export const TOPIC_PREREQUISITES: Record<string, string[]> = {
  // ── System Design — Beginner chain ───────────────────────────────────
  'how-the-internet-works': [],
  'client-server-architecture': ['how-the-internet-works'],
  'scalability-basics': ['client-server-architecture'],
  'load-balancing': ['scalability-basics'],
  'proxies-reverse-proxies': ['load-balancing'],
  'caching-fundamentals': ['scalability-basics'],
  'sql-vs-nosql': ['client-server-architecture'],
  'database-indexing': ['sql-vs-nosql'],
  'rest-api-design': ['client-server-architecture'],
  'authentication-authorization': ['rest-api-design'],
  'cdn-content-delivery': ['caching-fundamentals'],

  // ── System Design — Intermediate ─────────────────────────────────────
  'monolith-vs-microservices': ['scalability-basics', 'rest-api-design'],
  'cap-theorem': ['sql-vs-nosql'],
  'database-sharding-replication': ['database-indexing', 'cap-theorem'],
  'message-queues': ['monolith-vs-microservices'],
  'event-driven-architecture': ['message-queues'],
  'distributed-transactions': ['database-sharding-replication', 'cap-theorem'],
  'api-gateway-patterns': ['monolith-vs-microservices', 'rest-api-design'],
  'graphql-grpc-protocols': ['rest-api-design'],
  'rate-limiting-backpressure': ['api-gateway-patterns'],
  'real-time-systems': ['event-driven-architecture'],
  'search-systems': ['database-indexing', 'caching-fundamentals'],
  'containers-orchestration': ['monolith-vs-microservices'],
  'cicd-deployment-strategies': ['containers-orchestration'],

  // ── System Design — Advanced ─────────────────────────────────────────
  'distributed-consensus': ['distributed-transactions'],
  'consistent-hashing': ['database-sharding-replication'],
  'multi-region-architecture': [
    'database-sharding-replication',
    'cdn-content-delivery',
  ],
  'stream-processing': ['event-driven-architecture'],
  'service-mesh-observability': ['containers-orchestration'],
  'serverless-faas': ['containers-orchestration'],
  'data-pipelines-etl': ['stream-processing'],
  'security-zero-trust': ['authentication-authorization'],
  'disaster-recovery-ha': ['multi-region-architecture'],
  'cost-optimization-finops': ['multi-region-architecture'],
  'chaos-engineering': ['disaster-recovery-ha'],
  'system-design-case-studies': [
    'distributed-consensus',
    'multi-region-architecture',
  ],
};

/** Prerequisite slugs for a topic (empty array if none configured). */
export function getPrerequisitesForSlug(slug: string): string[] {
  return TOPIC_PREREQUISITES[slug] ?? [];
}

/** The prerequisite slugs not yet present in the completed set. */
export function getMissingPrerequisites(
  slug: string,
  completed: Set<string>,
): string[] {
  return getPrerequisitesForSlug(slug).filter((p) => !completed.has(p));
}

/** True when every prerequisite for the topic has been completed. */
export function prerequisitesMet(
  slug: string,
  completed: Set<string>,
): boolean {
  return getMissingPrerequisites(slug, completed).length === 0;
}
