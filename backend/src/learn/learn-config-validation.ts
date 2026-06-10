import { ALL_TOPICS } from './topics.config';
import { DESIGN_CHALLENGES, getChallengeById } from './design-challenges.config';
import { CAPSTONES } from './capstones.config';
import { TOPIC_PREREQUISITES } from './topic-prerequisites.config';

/**
 * Cross-checks the static learn configs against the topic catalogue.
 *
 * The Learn → Design bridge wires three configs together by topic slug
 * (design-challenges, capstones, prerequisites). A renamed or typo'd slug
 * doesn't crash anything — it silently breaks the loop: a "practice this"
 * suggestion never fires, a capstone can never unlock, a prerequisite can
 * never be satisfied. This validator makes those mistakes loud at startup
 * (and in tests) instead of invisible in production.
 *
 * Returns the list of problems found; callers decide whether to warn or fail.
 */
export function validateLearnConfigs(): string[] {
  const issues: string[] = [];
  const topicSlugs = new Set(ALL_TOPICS.map((t) => t.slug));

  // ── Design challenges: relatedTopicSlugs must exist ────────────────────
  for (const challenge of DESIGN_CHALLENGES) {
    for (const slug of challenge.relatedTopicSlugs) {
      if (!topicSlugs.has(slug)) {
        issues.push(
          `design challenge "${challenge.id}" references unknown topic slug "${slug}"`,
        );
      }
    }
  }

  // ── Capstones: member topics and challenge must exist ──────────────────
  for (const capstone of CAPSTONES) {
    for (const slug of capstone.topicSlugs) {
      if (!topicSlugs.has(slug)) {
        issues.push(
          `capstone "${capstone.id}" references unknown topic slug "${slug}"`,
        );
      }
    }
    if (!getChallengeById(capstone.challengeId)) {
      issues.push(
        `capstone "${capstone.id}" references unknown challenge "${capstone.challengeId}"`,
      );
    }
  }

  // ── Prerequisites: every key and value must exist ───────────────────────
  for (const [slug, prereqs] of Object.entries(TOPIC_PREREQUISITES)) {
    if (!topicSlugs.has(slug)) {
      issues.push(`prerequisites config keys unknown topic slug "${slug}"`);
    }
    for (const prereq of prereqs) {
      if (!topicSlugs.has(prereq)) {
        issues.push(
          `prerequisites for "${slug}" reference unknown topic slug "${prereq}"`,
        );
      }
    }
  }

  // ── Prerequisites: the dependency graph must be acyclic ────────────────
  // A cycle (A→B→…→A) would permanently lock every topic on it.
  const visiting = new Set<string>();
  const done = new Set<string>();
  const visit = (slug: string, path: string[]): void => {
    if (done.has(slug)) return;
    if (visiting.has(slug)) {
      issues.push(
        `prerequisite cycle detected: ${[...path, slug].join(' → ')}`,
      );
      return;
    }
    visiting.add(slug);
    for (const prereq of TOPIC_PREREQUISITES[slug] ?? []) {
      visit(prereq, [...path, slug]);
    }
    visiting.delete(slug);
    done.add(slug);
  };
  for (const slug of Object.keys(TOPIC_PREREQUISITES)) {
    visit(slug, []);
  }

  return issues;
}
