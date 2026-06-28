/**
 * Playful welcome copy shown by WelcomeModal right after auth. Two flavors:
 * `signup` ("welcome aboard") and `login` ("welcome back"). One is picked at
 * random on every login/signup, never repeating the previous line, so the
 * greeting stays fun instead of getting stale. Tone matches lib/pro-nudges.ts:
 * light, honest, no internal model names.
 *
 * `{name}` is replaced at render time with the user's first name. Write lines so
 * they still read cleanly when the name (and its surrounding punctuation) is
 * stripped for users without a name — see formatWelcomeLine().
 */
import type { LearnCategory } from '@/types';

export type WelcomeKind = 'login' | 'signup';

export type WelcomeMessage = {
  id: string;
  emoji: string;
  title: string;
  line: string;
  /** Small rotated call-to-action label for the single footer button. */
  cta: string;
};

export const SIGNUP_WELCOMES: WelcomeMessage[] = [
  {
    id: 'aboard',
    emoji: '🎉',
    title: "You're in, {name}!",
    line: "Welcome aboard. Your future self is already bragging about the systems you're about to design.",
    cta: "Let's build",
  },
  {
    id: 'blankcanvas',
    emoji: '🧑‍🎨',
    title: 'Fresh account, {name}',
    line: 'Blank canvas, infinite architectures. No pressure, but the whiteboard has been waiting its whole life for you.',
    cta: 'Start designing',
  },
  {
    id: 'firstday',
    emoji: '🚀',
    title: 'Day one, {name}',
    line: 'New here? Perfect. We promise more "aha" moments and fewer 3am production incidents.',
    cta: "Let's go",
  },
  {
    id: 'rubberduck',
    emoji: '🦆',
    title: 'Welcome, {name}',
    line: "Think of this as a rubber duck that actually talks back — and knows what a load balancer is.",
    cta: 'Meet my duck',
  },
  {
    id: 'snacks',
    emoji: '🍿',
    title: 'Grab a snack, {name}',
    line: "You just signed up for the good kind of system design — the kind where nothing pages you at midnight.",
    cta: "I'm ready",
  },
  {
    id: 'genius',
    emoji: '✨',
    title: 'Welcome aboard, {name}',
    line: "Your first design is on the house. Spoiler: you're going to want to make more.",
    cta: 'Show me',
  },
];

export const LOGIN_WELCOMES: WelcomeMessage[] = [
  {
    id: 'missedyou',
    emoji: '👋',
    title: 'Welcome back, {name}',
    line: 'The diagrams missed you. The arrows were starting to point in random directions.',
    cta: "Let's go",
  },
  {
    id: 'coffee',
    emoji: '☕',
    title: 'Good to see you, {name}',
    line: 'Coffee in hand? Excellent. The architecture is not going to design itself (yet).',
    cta: 'Back to it',
  },
  {
    id: 'streak',
    emoji: '🔥',
    title: "You're back, {name}",
    line: "Look who couldn't stay away. The whiteboard lit up the second you logged in.",
    cta: 'Resume',
  },
  {
    id: 'sequel',
    emoji: '🎬',
    title: 'Welcome back, {name}',
    line: 'Round two. Same brilliant you, hopefully fewer single points of failure this time.',
    cta: "Let's build",
  },
  {
    id: 'hero',
    emoji: '🦸',
    title: 'There you are, {name}',
    line: 'The systems were stable while you were gone. Suspiciously stable. Let’s change that.',
    cta: 'Dive in',
  },
  {
    id: 'returns',
    emoji: '🪃',
    title: 'Welcome back, {name}',
    line: "You came back like a well-tuned cache — fast and right when we needed you.",
    cta: 'Continue',
  },
];

/**
 * Tiny, funny system-design "did you know?" lines shown under the greeting.
 * Shared across login/signup and rotated independently, so the greeting + fact
 * combo stays fresh. Keep them short and self-contained (one sentence).
 */
export type WelcomeFact = { id: string; text: string };

// A deliberately large pool so the "recently seen" rotation (see pickFact +
// welcome-storage) can avoid repeats for weeks of daily logins — the user
// forgets a fact long before it comes back around. Keep ids + text in sync with
// the backend copy in backend/src/tts/welcome-facts.ts (WELCOME_FACT_TEXT),
// which the /tts/welcome voice endpoint reads.
export const WELCOME_FACTS: WelcomeFact[] = [
  { id: 'cache', text: 'There are only two hard things in computer science: cache invalidation, naming things, and off-by-one errors.' },
  { id: 'cloud', text: "The cloud is just someone else's computer having a worse day than you." },
  { id: 'micro', text: 'A microservice is a monolith that learned to make phone calls.' },
  { id: 'dns', text: "It's never the code. It's DNS. It's always DNS." },
  { id: 'queue', text: 'Adding a queue solves your problem and politely hands you two new ones.' },
  { id: 'fastquery', text: 'The fastest database query is the one you never make.' },
  { id: 'logging', text: 'Every distributed system is a haunted house until someone adds logging.' },
  { id: 'scale', text: 'Scalability is the fine art of failing in more places at once — gracefully.' },
  { id: 'retry', text: 'A retry without a backoff is just a denial-of-service attack on your own server.' },
  { id: 'idempotent', text: "Idempotent means you can panic and hit 'submit' five times safely. Probably." },
  { id: 'twogenerals', text: 'Two services agreeing on anything is basically a small miracle with a timeout.' },
  { id: 'eventual', text: 'Eventual consistency: your data will be correct, eventually, right after you stop looking.' },
  { id: 'monolith', text: "A monolith isn't legacy — it's 'battle-tested' until you have to deploy it." },
  { id: 'standup', text: 'The system is fine. The 9am standup is the real single point of failure.' },
  { id: 'nplusone', text: 'The N+1 query: where one innocent loop quietly DDoSes your own database.' },
  { id: 'premature', text: 'Premature optimization is the root of all evil. So is zero optimization. Balance is hard.' },
  { id: 'yaml', text: 'Nobody fully understands YAML indentation. We just negotiate with it.' },
  { id: 'regex', text: 'You had one problem, reached for a regex, and now you have two problems.' },
  { id: 'prod', text: "It works on my machine — so we'll ship my machine. (Please don't.)" },
  { id: 'stateless', text: 'Stateless services are great until someone asks where the state went.' },
  { id: 'loadbalancer', text: "A load balancer's whole job is to spread the chaos evenly. Teamwork." },
  { id: 'cap', text: 'CAP theorem: pick two. The universe picks the third for you anyway.' },
  { id: 'backup', text: 'Nobody actually wants backups. Everybody wants restores.' },
  { id: 'ratelimit', text: 'A rate limit is just the server setting healthy boundaries. Respect them.' },
  { id: 'latency', text: "You can't beat the speed of light, but marketing will still ask you to." },
  { id: 'cron', text: "Every cron job runs flawlessly until the one night you're on call." },
  { id: 'tinybugs', text: 'Microservices: we turned one bug into twelve tiny, independently deployable bugs.' },
  { id: 'docs', text: 'The documentation is always up to date — with a previous version of reality.' },
  { id: 'indexes', text: "Add an index, they said. It'll be fast, they said. (It usually is, honestly.)" },
  { id: 'timeout', text: 'Hope is not a strategy. That is why we invented timeouts.' },
  { id: 'distributed', text: "A distributed system is one where a computer you didn't know existed can ruin your day." },
  { id: 'graceful', text: 'Graceful degradation: failing so politely the user almost enjoys it.' },
  { id: 'staging', text: 'Staging is just production wearing a fake mustache.' },
  { id: 'immutable', text: "Immutable infrastructure: don't fix the server, replace it. Like a goldfish." },
  { id: 'observability', text: 'If a server crashes and no dashboard sees it, does it still page you? Yes. At 3am.' },
  { id: 'schema', text: "There's no such thing as schemaless — just a schema nobody wrote down." },
  { id: 'cooks', text: 'Adding more servers is like adding more cooks: sometimes soup, sometimes chaos.' },
  { id: 'deadlock', text: 'Two transactions walk into a lock. Neither walks out.' },
  { id: 'bikeshed', text: 'Teams spend five minutes on the database and an hour naming the button.' },
  { id: 'techdebt', text: 'Tech debt is the only loan where the interest is paid in 2am alerts.' },
  { id: 'singlesource', text: 'Single source of truth: a beautiful idea your spreadsheet strongly disagrees with.' },
  { id: 'horizontal', text: 'Scaling horizontally just means your problems now travel in groups.' },
  { id: 'hotfix', text: 'A hotfix is a temporary solution that becomes permanent the moment it works.' },
  { id: 'messagebus', text: 'The message bus always delivers. Order and timing are merely suggestions.' },
  { id: 'rollback', text: "The two bravest words in engineering: 'just rollback'." },
];

/**
 * Maps a fun fact to the Learn category it riffs on, so the welcome modal's CTA
 * can drop the user straight into related topics ("learn the thing the joke is
 * about"). Not every fact has a clean home — unmapped ids fall back to the Learn
 * hub. Keyed on fact id, not text, so it survives copy tweaks. Categories are
 * type-checked against LearnCategory, so a typo or removed category won't build.
 */
const FACT_CATEGORY: Partial<Record<string, LearnCategory>> = {
  cache: 'CACHING_STRATEGIES',
  cloud: 'CLOUD_ARCHITECTURE',
  micro: 'MICROSERVICES',
  tinybugs: 'MICROSERVICES',
  monolith: 'MICROSERVICES',
  dns: 'COMPUTER_NETWORKS',
  queue: 'MESSAGING_SYSTEMS',
  messagebus: 'MESSAGING_SYSTEMS',
  fastquery: 'DATABASE_DESIGN',
  nplusone: 'DATABASE_DESIGN',
  indexes: 'DATABASE_DESIGN',
  schema: 'DATABASE_DESIGN',
  singlesource: 'DATABASE_DESIGN',
  logging: 'OBSERVABILITY',
  observability: 'OBSERVABILITY',
  scale: 'DISTRIBUTED_SYSTEMS',
  distributed: 'DISTRIBUTED_SYSTEMS',
  horizontal: 'DISTRIBUTED_SYSTEMS',
  cooks: 'DISTRIBUTED_SYSTEMS',
  twogenerals: 'DISTRIBUTED_SYSTEMS',
  eventual: 'DISTRIBUTED_SYSTEMS',
  cap: 'DISTRIBUTED_SYSTEMS',
  retry: 'DISTRIBUTED_SYSTEMS',
  timeout: 'DISTRIBUTED_SYSTEMS',
  graceful: 'DISTRIBUTED_SYSTEMS',
  loadbalancer: 'DISTRIBUTED_SYSTEMS',
  deadlock: 'CONCURRENCY',
  idempotent: 'API_DESIGN',
  ratelimit: 'API_DESIGN',
  stateless: 'API_DESIGN',
  latency: 'WEB_PERFORMANCE',
  yaml: 'DEVOPS',
  cron: 'DEVOPS',
  hotfix: 'DEVOPS',
  immutable: 'DEVOPS',
  rollback: 'CI_CD',
  staging: 'CI_CD',
  prod: 'CI_CD',
  backup: 'SRE',
  premature: 'SOFTWARE_ENGINEERING',
  docs: 'SOFTWARE_ENGINEERING',
  bikeshed: 'SOFTWARE_ENGINEERING',
  techdebt: 'CLEAN_CODE',
  regex: 'PROBLEM_SOLVING',
  standup: 'SCRUM_MASTER',
};

/** The Learn category a fact links to, if any (see FACT_CATEGORY). */
export function categoryForFact(id: string): LearnCategory | undefined {
  return FACT_CATEGORY[id];
}

function listFor(kind: WelcomeKind): WelcomeMessage[] {
  return kind === 'signup' ? SIGNUP_WELCOMES : LOGIN_WELCOMES;
}

/**
 * Pick a welcome message for `kind`, avoiding `lastId` so the same line never
 * shows twice in a row. Pure — caller owns the persisted lastId. Mirrors
 * pickNudge() in hooks/useProNudge.ts.
 */
export function pickWelcome(kind: WelcomeKind, lastId: string): WelcomeMessage {
  const all = listFor(kind);
  const candidates = all.filter((m) => m.id !== lastId);
  const pool = candidates.length > 0 ? candidates : all;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Pick a fun fact, avoiding every id in `recentIds` (the recently-shown window)
 * so a fact doesn't recur until the user has cycled past many others — long
 * enough that they've forgotten it. Falls back to the full pool if everything
 * is "recent" (window >= pool size).
 */
export function pickFact(recentIds: string[]): WelcomeFact {
  const recent = new Set(recentIds);
  const candidates = WELCOME_FACTS.filter((f) => !recent.has(f.id));
  const pool = candidates.length > 0 ? candidates : WELCOME_FACTS;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Replace the `{name}` token with the user's first name. When no name is
 * available, drop the token along with any orphaned punctuation/whitespace so
 * the sentence still reads naturally (e.g. "You're in, {name}!" → "You're in!").
 */
export function formatWelcomeText(text: string, firstName?: string | null): string {
  const name = firstName?.trim();
  if (name) return text.replace(/\{name\}/g, name);
  return text
    .replace(/,?\s*\{name\}/g, '') // ", {name}" or " {name}" → ""
    .replace(/\s{2,}/g, ' ')
    .trim();
}
