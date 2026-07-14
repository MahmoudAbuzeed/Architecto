/**
 * Witty engineer one-liners — the single source of truth for the app's playful
 * voice in the "in-between" moments: waiting for a design, staring at an empty
 * screen, getting an answer wrong, or hitting a milestone.
 *
 * Tone matches lib/welcome-messages.ts (WELCOME_FACTS) and lib/pro-nudges.ts:
 * honest, light, dry dev humor. No internal model names. Keep each line short
 * and self-contained (one sentence). Add freely — pickQuip handles rotation.
 */

/** Playful "thinking out loud" lines shown while a design is generating. */
export const GENERATING_QUIPS: string[] = [
  'Negotiating with the CAP theorem…',
  'Drawing arrows that actually point somewhere…',
  'Pretending the network is reliable…',
  'Convincing the database to behave under load…',
  'Adding a cache, creating two new problems…',
  'Sharding things that did not ask to be sharded…',
  'Right-sizing the load balancer’s ego…',
  'Making the diagram look intentional…',
  'Asking the queue to please calm down…',
  'Trading consistency for availability (and back again)…',
  'Estimating capacity with suspicious confidence…',
  'Removing the single point of failure we just added…',
];

/** Playful lines shown while an interactive visualization is being built. */
export const VISUALIZATION_QUIPS: string[] = [
  'Teaching the packets to dance…',
  'Bribing the DNS resolver…',
  'Aligning boxes to the pixel grid…',
  'Drawing arrows that actually mean something…',
  'Negotiating with the load balancer…',
  'Untangling the request spaghetti…',
  'Animating the happy path (and the sad one)…',
];

/** Playful lines shown while a diagram is rendering. */
export const DIAGRAM_QUIPS: string[] = [
  'Nudging the nodes into place…',
  'Making the edges behave…',
  'Straightening every last arrow…',
  'Summoning the layout engine…',
  'Making the diagram look intentional…',
];

/** Playful lines shown while the tutor prepares questions. */
export const QUESTIONS_QUIPS: string[] = [
  'Cooking up a few good questions…',
  'Sharpening the follow-ups…',
  'Double-checking the edge cases…',
  'Choosing my words carefully…',
  'Making sure it actually lands…',
];

/** Playful lines shown while the tutor is thinking (no content yet). */
export const THINKING_QUIPS: string[] = [
  'Warming up the neurons…',
  'Connecting the dots…',
  'Doing the mental math…',
  'Consulting the rubber duck…',
  'Pretending this is easy…',
];

/** Witty empty-state lines for "nothing here yet" surfaces. */
export const EMPTY_QUIPS: string[] = [
  'Emptier than a freshly provisioned database.',
  'No designs yet — the whiteboard is bored.',
  'A blank canvas, infinite architectures. No pressure.',
  'Nothing here. Even the cache is empty.',
  '404: masterpieces not found. Yet.',
  'This space is more available than it is consistent.',
];

/** Encouraging, never-mean reactions to a wrong answer. */
export const WRONG_ANSWER_QUIPS: string[] = [
  'Bold guess. Wrong, but bold.',
  'Even prod fails sometimes.',
  'Not it — but now you’ll never forget it.',
  'Close, like eventual consistency.',
  'Off by one, metaphorically.',
  'That’s a rollback, not a deploy.',
  'Good instinct, wrong branch.',
];

/** Short hype lines for streak / completion milestones. */
export const MILESTONE_QUIPS: string[] = [
  'Streak secured. Uptime: impressive.',
  'Another day, zero incidents.',
  'You’re scaling horizontally now.',
  'That’s a green build.',
  'Consistency level: strong.',
];

/**
 * Pick a line from `pool`, avoiding `last` so the same line never shows twice in
 * a row. Pure — the caller owns any persisted `last`. Mirrors pickWelcome() in
 * lib/welcome-messages.ts.
 */
export function pickQuip(pool: string[], last?: string): string {
  if (pool.length === 0) return '';
  const candidates = pool.filter((q) => q !== last);
  const choices = candidates.length > 0 ? candidates : pool;
  return choices[Math.floor(Math.random() * choices.length)];
}
