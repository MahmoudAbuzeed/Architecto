import { ALL_TOPICS, SYSTEM_DESIGN_TOPICS } from './topics.config';
import {
  DESIGN_CHALLENGES,
  getChallengeById,
  getChallengeForTopic,
} from './design-challenges.config';
import { CAPSTONES } from './capstones.config';
import { TOPIC_PREREQUISITES } from './topic-prerequisites.config';
import { SD_QUIZ_BANK } from './sd-quiz-bank.config';
import { SD_FLASHCARDS } from './sd-flashcards.config';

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
  const challengeIds = new Set<string>();
  for (const challenge of DESIGN_CHALLENGES) {
    if (challengeIds.has(challenge.id)) {
      issues.push(`duplicate design challenge id "${challenge.id}"`);
    }
    challengeIds.add(challenge.id);

    for (const slug of challenge.relatedTopicSlugs) {
      if (!topicSlugs.has(slug)) {
        issues.push(
          `design challenge "${challenge.id}" references unknown topic slug "${slug}"`,
        );
      }
    }

    // Provenance round-trip: the FIRST related slug is stored on the design
    // session (ChallengeBrowser/CapstoneSection use relatedTopicSlugs[0]) and
    // resolved back via getChallengeForTopic at scoring time — first match
    // wins, so it must resolve to THIS challenge or the user gets graded
    // against the wrong rubric.
    const first = challenge.relatedTopicSlugs[0];
    if (!first) {
      issues.push(
        `design challenge "${challenge.id}" has no related topic slugs`,
      );
    } else {
      const resolved = getChallengeForTopic(first);
      if (resolved?.id !== challenge.id) {
        issues.push(
          `design challenge "${challenge.id}": provenance slug "${first}" resolves to "${resolved?.id ?? 'nothing'}" — reorder relatedTopicSlugs so the first slug round-trips`,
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

  // ── SD quiz bank: integrity + full flagship-track coverage ─────────────
  const sdSlugs = new Set(SYSTEM_DESIGN_TOPICS.map((t) => t.slug));
  const quizSlugs = new Set<string>();
  for (const quiz of SD_QUIZ_BANK) {
    if (quizSlugs.has(quiz.topicSlug)) {
      issues.push(
        `duplicate quiz for topic "${quiz.topicSlug}" in SD quiz bank`,
      );
    }
    quizSlugs.add(quiz.topicSlug);

    if (!topicSlugs.has(quiz.topicSlug)) {
      issues.push(
        `SD quiz bank references unknown topic slug "${quiz.topicSlug}"`,
      );
    }
    if (quiz.questions.length < 4) {
      issues.push(
        `SD quiz for "${quiz.topicSlug}" has only ${quiz.questions.length} questions (minimum 4)`,
      );
    }
    for (const q of quiz.questions) {
      if (!q.options.includes(q.correctAnswer)) {
        issues.push(
          `SD quiz "${quiz.topicSlug}" question "${q.question.slice(0, 60)}…": correctAnswer is not one of the options`,
        );
      }
      if (new Set(q.options).size !== q.options.length) {
        issues.push(
          `SD quiz "${quiz.topicSlug}" question "${q.question.slice(0, 60)}…": duplicate options`,
        );
      }
    }
  }
  // Every flagship-track topic must have a quiz — a new topic without one
  // ships a visible content gap, so fail CI instead.
  for (const slug of sdSlugs) {
    if (!quizSlugs.has(slug)) {
      issues.push(
        `SYSTEM_DESIGN topic "${slug}" has no quiz in the SD quiz bank`,
      );
    }
  }

  // ── SD flashcards: integrity + full flagship-track coverage ────────────
  for (const [slug, cards] of Object.entries(SD_FLASHCARDS)) {
    if (!topicSlugs.has(slug)) {
      issues.push(`SD flashcards reference unknown topic slug "${slug}"`);
    }
    if (cards.length < 4) {
      issues.push(
        `SD flashcards for "${slug}" has only ${cards.length} cards (minimum 4)`,
      );
    }
  }
  for (const slug of sdSlugs) {
    if (!SD_FLASHCARDS[slug] || SD_FLASHCARDS[slug].length === 0) {
      issues.push(`SYSTEM_DESIGN topic "${slug}" has no curated flashcards`);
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
