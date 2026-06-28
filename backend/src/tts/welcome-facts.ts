/**
 * Server-side copy of the welcome modal's fun-fact text, keyed by id. The
 * /tts/welcome endpoint synthesizes ONLY these fixed sentences (it takes a
 * factId, never free text) so the premium voice can be advertised to every
 * user — including free ones — without opening general paid TTS to abuse.
 *
 * Keep these ids + text in sync with the frontend list in
 * frontend/src/lib/welcome-messages.ts (WELCOME_FACTS).
 */
export const WELCOME_FACT_TEXT: Record<string, string> = {
  cache:
    'There are only two hard things in computer science: cache invalidation, naming things, and off-by-one errors.',
  cloud:
    "The cloud is just someone else's computer having a worse day than you.",
  micro: 'A microservice is a monolith that learned to make phone calls.',
  dns: "It's never the code. It's DNS. It's always DNS.",
  queue:
    'Adding a queue solves your problem and politely hands you two new ones.',
  fastquery: 'The fastest database query is the one you never make.',
  logging:
    'Every distributed system is a haunted house until someone adds logging.',
  scale:
    'Scalability is the fine art of failing in more places at once — gracefully.',
  retry:
    'A retry without a backoff is just a denial-of-service attack on your own server.',
  idempotent:
    "Idempotent means you can panic and hit 'submit' five times safely. Probably.",
  twogenerals:
    'Two services agreeing on anything is basically a small miracle with a timeout.',
  eventual:
    'Eventual consistency: your data will be correct, eventually, right after you stop looking.',
  monolith:
    "A monolith isn't legacy — it's 'battle-tested' until you have to deploy it.",
  standup:
    'The system is fine. The 9am standup is the real single point of failure.',
  nplusone:
    'The N+1 query: where one innocent loop quietly DDoSes your own database.',
  premature:
    'Premature optimization is the root of all evil. So is zero optimization. Balance is hard.',
  yaml: 'Nobody fully understands YAML indentation. We just negotiate with it.',
  regex:
    'You had one problem, reached for a regex, and now you have two problems.',
  prod: "It works on my machine — so we'll ship my machine. (Please don't.)",
  stateless:
    'Stateless services are great until someone asks where the state went.',
  loadbalancer:
    "A load balancer's whole job is to spread the chaos evenly. Teamwork.",
  cap: 'CAP theorem: pick two. The universe picks the third for you anyway.',
  backup: 'Nobody actually wants backups. Everybody wants restores.',
  ratelimit:
    'A rate limit is just the server setting healthy boundaries. Respect them.',
  latency:
    "You can't beat the speed of light, but marketing will still ask you to.",
  cron: "Every cron job runs flawlessly until the one night you're on call.",
  tinybugs:
    'Microservices: we turned one bug into twelve tiny, independently deployable bugs.',
  docs: 'The documentation is always up to date — with a previous version of reality.',
  indexes:
    "Add an index, they said. It'll be fast, they said. (It usually is, honestly.)",
  timeout: 'Hope is not a strategy. That is why we invented timeouts.',
  distributed:
    "A distributed system is one where a computer you didn't know existed can ruin your day.",
  graceful:
    'Graceful degradation: failing so politely the user almost enjoys it.',
  staging: 'Staging is just production wearing a fake mustache.',
  immutable:
    "Immutable infrastructure: don't fix the server, replace it. Like a goldfish.",
  observability:
    'If a server crashes and no dashboard sees it, does it still page you? Yes. At 3am.',
  schema:
    "There's no such thing as schemaless — just a schema nobody wrote down.",
  cooks:
    'Adding more servers is like adding more cooks: sometimes soup, sometimes chaos.',
  deadlock: 'Two transactions walk into a lock. Neither walks out.',
  bikeshed:
    'Teams spend five minutes on the database and an hour naming the button.',
  techdebt:
    'Tech debt is the only loan where the interest is paid in 2am alerts.',
  singlesource:
    'Single source of truth: a beautiful idea your spreadsheet strongly disagrees with.',
  horizontal:
    'Scaling horizontally just means your problems now travel in groups.',
  hotfix:
    'A hotfix is a temporary solution that becomes permanent the moment it works.',
  messagebus:
    'The message bus always delivers. Order and timing are merely suggestions.',
  rollback: "The two bravest words in engineering: 'just rollback'.",
};
