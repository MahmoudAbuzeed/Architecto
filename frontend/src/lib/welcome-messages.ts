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
  // ── Expansion batch: keep ids + text in sync with backend welcome-facts.ts ──
  { id: 'kubernetes', text: 'Kubernetes solves the problem of having too much free time and far too few YAML files.' },
  { id: 'docker', text: 'Docker: it works in the container, so we ship the container and pray about everything outside it.' },
  { id: 'terraform', text: 'Terraform plan says nothing will change. Terraform apply has its own opinions.' },
  { id: 'servicemesh', text: 'A service mesh gives every service a sidecar, so your latency is never lonely.' },
  { id: 'linux', text: 'Nine outages out of ten are fixed by turning it off and on again. The tenth one needs Linux.' },
  { id: 'security', text: "Security is everyone's job, which is precisely why it becomes nobody's until the audit." },
  { id: 'password', text: "The most secure password is the one even you can't remember." },
  { id: 'plaintext', text: 'Storing passwords in plaintext is a wonderful way to end up in the news.' },
  { id: 'zerotrust', text: 'Zero trust means the network finally trusts no one — especially you.' },
  { id: 'keymgmt', text: 'Encryption is the easy part. Key management is where the dreams go to die.' },
  { id: 'tcp', text: 'TCP guarantees delivery the way a toddler guarantees a nap: eventually, after several retries.' },
  { id: 'cors', text: 'CORS is the browser refusing to trust you, and honestly it usually has a point.' },
  { id: 'packets', text: "There is no cloud — only other people's packets taking the scenic route." },
  { id: 'http200', text: 'HTTP 200 OK is the most confident lie an API will ever tell you.' },
  { id: 'ipv6', text: "We have been 'just about to switch to IPv6' since before half the team was born." },
  { id: 'migration', text: 'A database migration is a tiny, calm change that runs flawlessly everywhere except production.' },
  { id: 'nosql', text: 'NoSQL means no schema today and six undocumented schemas by next quarter.' },
  { id: 'joins', text: 'SQL joins are easy right up until the third table shows up uninvited.' },
  { id: 'acid', text: 'ACID compliance: four letters standing between you and a truly memorable weekend.' },
  { id: 'sharding', text: 'Sharding splits one big problem into many small problems that quietly resent each other.' },
  { id: 'orm', text: 'An ORM saves you from SQL right until you have to read the SQL it wrote.' },
  { id: 'ttl', text: 'Every cache is correct until its TTL, at which point it becomes a very fast liar.' },
  { id: 'thundering', text: 'When the cache expires, ten thousand requests stampede the database in perfect unison.' },
  { id: 'versioning', text: 'There are two kinds of APIs: versioned ones, and future sources of regret.' },
  { id: 'rest', text: 'Everyone swears their API is RESTful. The HTTP verbs would like a word.' },
  { id: 'webhook', text: 'A webhook is a promise to call you back, delivered with the reliability of a teenager.' },
  { id: 'pagination', text: "Skip pagination and one day your 'small' endpoint returns the entire internet." },
  { id: 'ordering', text: 'The two hardest problems in distributed systems: exactly-once delivery, message ordering, and exactly-once delivery.' },
  { id: 'splitbrain', text: 'Split brain: when both halves of the cluster are absolutely certain they are the one in charge.' },
  { id: 'consensus', text: 'Getting five servers to agree is harder than getting five engineers to agree, and that is saying a lot.' },
  { id: 'leader', text: 'Leader election: the one election where the winner instantly becomes a single point of failure.' },
  { id: 'deadletter', text: 'The dead-letter queue is where messages go to be ignored with dignity.' },
  { id: 'kafka', text: 'Adding Kafka makes you a real engineer and your ops team a real insomniac.' },
  { id: 'eventsourcing', text: 'Event sourcing: never delete data again, then regret that decision forever.' },
  { id: 'backpressure', text: "Backpressure is your system politely whispering 'slower, please' before it stops whispering." },
  { id: 'serverless', text: "Serverless still has servers. They are simply someone else's problem and your invoice." },
  { id: 'coldstart', text: 'Serverless scales to infinity, and your very first user waits for the cold start to prove it.' },
  { id: 'cloudbill', text: 'The cloud scales infinitely, and so does the bill if you forget one little cron job.' },
  { id: 'multiregion', text: 'Multi-region failover works perfectly in the diagram and exactly once in real life.' },
  { id: 'objectstore', text: 'Half the internet is one misconfigured storage bucket away from a very public afternoon.' },
  { id: 'race', text: 'A race condition only appears in production, in front of the customer, and never in the debugger.' },
  { id: 'mutex', text: 'Add a lock to fix the race, add a deadlock to fix the lock. We call this progress.' },
  { id: 'threads', text: 'Threads share memory the way roommates share a fridge: chaotically, with mysterious losses.' },
  { id: 'async', text: 'Async/await turned callback hell into a slightly more fashionable purgatory.' },
  { id: 'alerts', text: "An alert nobody acts on isn't monitoring — it's expensive background noise." },
  { id: 'dashboards', text: 'We have forty-seven dashboards and still hear about outages first from Twitter.' },
  { id: 'slo', text: 'An SLO is a promise you make in a meeting and break at 3am.' },
  { id: 'pager', text: 'The pager stays perfectly silent right up until you sit down to eat.' },
  { id: 'postmortem', text: 'A blameless postmortem is where everyone calmly agrees it was, once again, DNS.' },
  { id: 'chaos', text: "Chaos engineering: breaking production on purpose so it can't surprise you by breaking on accident." },
  { id: 'greenbuild', text: 'A green build is a beautiful, fragile thing that lasts right up until your next commit.' },
  { id: 'flaky', text: 'A flaky test is just a coin flip wearing a lab coat.' },
  { id: 'fridaydeploy', text: 'Deploy on Friday and, by Saturday, the weekend has deployed you.' },
  { id: 'pipeline', text: 'The CI pipeline is two minutes of tests and eighteen minutes of waiting for a free runner.' },
  { id: 'canary', text: 'A canary deploy quietly sacrifices five percent of your users so the rest never find out.' },
  { id: 'featureflag', text: 'Every feature flag is temporary, especially the ones from 2019 still living in the code.' },
  { id: 'coverage', text: '100% test coverage proves every line runs, not that a single one of them is correct.' },
  { id: 'e2e', text: 'End-to-end tests reliably catch everything except the thing that actually broke.' },
  { id: 'mocks', text: 'Mock enough dependencies and you have written a lovely, thorough test for your mocks.' },
  { id: 'css', text: "CSS is easy: just center the div. We'll see you in three business days." },
  { id: 'reactstate', text: 'Every React app starts simple and ends with four state libraries arguing in the corner.' },
  { id: 'rerender', text: 'Your component re-renders forty times a second and insists everything is completely fine.' },
  { id: 'hydration', text: 'Server-side rendering is wonderfully fast until hydration shows up and redoes all the work.' },
  { id: 'bundle', text: 'Your bundle is four megabytes because you imported an entire library to use one function.' },
  { id: 'naming2', text: "We named the variables 'temp', 'data', and 'manager2', and now they quietly run payroll." },
  { id: 'staleComment', text: 'The comment explains what the code used to do. The code now does something else entirely.' },
  { id: 'estimate', text: 'Take your honest estimate, multiply by pi, then double it, then quietly apologize in advance.' },
  { id: 'legacy', text: 'Legacy code is simply code that works and that nobody is brave enough to touch.' },
  { id: 'refactor2', text: 'A two-line refactor touched forty-seven files and, somehow, broke the office printer.' },
  { id: 'todo', text: 'The oldest artifact in any codebase is the TODO comment promising to fix it soon.' },
  { id: 'rewrite', text: "Every 'we'll just rewrite it' is a love letter to next year's on-call engineer." },
  { id: 'stackoverflow', text: 'Half of senior engineering is knowing precisely which Stack Overflow answer to copy.' },
  { id: 'debugging', text: 'Debugging is being the detective in a crime thriller where you are also the prime suspect.' },
  { id: 'printf', text: 'The most advanced debugger ever invented is still a well-placed print statement.' },
  { id: 'unknownfix', text: "If it works and nobody knows why, you don't have a fix — you have a scheduled incident." },
  { id: 'mlstats', text: 'Machine learning is just statistics that went to a much fancier conference.' },
  { id: 'prompt', text: 'Prompt engineering is begging, but very precisely, and calling it a discipline.' },
  { id: 'gputrain', text: 'Training a model is five percent genius and ninety-five percent waiting on the GPU.' },
  { id: 'hallucinate', text: 'A model that is confidently wrong is just an intern with infinite stamina.' },
  { id: 'bigdata', text: "Big data begins the moment 'just open it in a spreadsheet' stops being a sentence anyone says." },
  { id: 'etl', text: 'ETL stands for Extract, Transform, and Lose-three-rows-nobody-can-quite-explain.' },
  { id: 'schemachange', text: 'Every data pipeline is one upstream schema change away from a deeply fascinating Monday.' },
  { id: 'sprintplan', text: 'Sprint planning: the ceremony where we cheerfully promise things our future selves will resent.' },
  { id: 'retro', text: "Every retrospective concludes with 'better communication', and somehow communication never improves." },
  { id: 'mvp', text: "The 'M' in MVP secretly stands for 'more than we will ever actually have time to build'." },
  { id: 'scopecreep', text: 'Scope creep is just a feature request wearing a convincing trench coat.' },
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
  // ── Expansion batch ──
  kubernetes: 'KUBERNETES',
  docker: 'DOCKER',
  terraform: 'TERRAFORM',
  servicemesh: 'SERVICE_MESH',
  linux: 'LINUX',
  security: 'SECURITY',
  password: 'SECURITY',
  plaintext: 'SECURITY',
  zerotrust: 'SECURITY',
  keymgmt: 'SECURITY',
  tcp: 'COMPUTER_NETWORKS',
  cors: 'COMPUTER_NETWORKS',
  packets: 'NETWORKING',
  http200: 'COMPUTER_NETWORKS',
  ipv6: 'NETWORKING',
  migration: 'DATABASE_DESIGN',
  nosql: 'DATABASE_DESIGN',
  joins: 'DATABASE_DESIGN',
  acid: 'DATABASE_DESIGN',
  sharding: 'DATABASE_DESIGN',
  orm: 'DATABASE_DESIGN',
  ttl: 'CACHING_STRATEGIES',
  thundering: 'CACHING_STRATEGIES',
  versioning: 'API_DESIGN',
  rest: 'API_DESIGN',
  webhook: 'API_DESIGN',
  pagination: 'API_DESIGN',
  ordering: 'DISTRIBUTED_SYSTEMS',
  splitbrain: 'DISTRIBUTED_SYSTEMS',
  consensus: 'DISTRIBUTED_SYSTEMS',
  leader: 'DISTRIBUTED_SYSTEMS',
  deadletter: 'MESSAGING_SYSTEMS',
  kafka: 'EVENT_DRIVEN',
  eventsourcing: 'EVENT_DRIVEN',
  backpressure: 'MESSAGING_SYSTEMS',
  serverless: 'SERVERLESS',
  coldstart: 'SERVERLESS',
  cloudbill: 'CLOUD_ARCHITECTURE',
  multiregion: 'CLOUD_ARCHITECTURE',
  objectstore: 'CLOUD_PLATFORMS',
  race: 'CONCURRENCY',
  mutex: 'CONCURRENCY',
  threads: 'CONCURRENCY',
  async: 'CONCURRENCY',
  alerts: 'OBSERVABILITY',
  dashboards: 'OBSERVABILITY',
  slo: 'SRE',
  pager: 'SRE',
  postmortem: 'SRE',
  chaos: 'SRE',
  greenbuild: 'CI_CD',
  flaky: 'TESTING',
  fridaydeploy: 'CI_CD',
  pipeline: 'CI_CD',
  canary: 'CI_CD',
  featureflag: 'SOFTWARE_ENGINEERING',
  coverage: 'TESTING',
  e2e: 'TESTING',
  mocks: 'TESTING',
  css: 'CSS_ARCHITECTURE',
  reactstate: 'REACT_ECOSYSTEM',
  rerender: 'REACT_ECOSYSTEM',
  hydration: 'FRONTEND',
  bundle: 'WEB_PERFORMANCE',
  naming2: 'CLEAN_CODE',
  staleComment: 'CLEAN_CODE',
  estimate: 'SOFTWARE_ENGINEERING',
  legacy: 'SOFTWARE_ENGINEERING',
  refactor2: 'CLEAN_CODE',
  todo: 'SOFTWARE_ENGINEERING',
  rewrite: 'SOFTWARE_ENGINEERING',
  stackoverflow: 'PROBLEM_SOLVING',
  debugging: 'PROBLEM_SOLVING',
  printf: 'PROBLEM_SOLVING',
  unknownfix: 'PROBLEM_SOLVING',
  mlstats: 'AI_ML',
  prompt: 'GENERATIVE_AI',
  gputrain: 'DEEP_LEARNING',
  hallucinate: 'GENERATIVE_AI',
  bigdata: 'BIG_DATA',
  etl: 'DATA_ENGINEERING',
  schemachange: 'DATA_ENGINEERING',
  sprintplan: 'SPRINT_PLANNING',
  retro: 'RETROSPECTIVES',
  mvp: 'PRODUCT_STRATEGY',
  scopecreep: 'PROJECT_MANAGEMENT',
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
