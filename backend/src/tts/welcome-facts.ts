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
  // ── Expansion batch: keep ids + text in sync with frontend welcome-messages.ts ──
  kubernetes:
    'Kubernetes solves the problem of having too much free time and far too few YAML files.',
  docker:
    'Docker: it works in the container, so we ship the container and pray about everything outside it.',
  terraform:
    'Terraform plan says nothing will change. Terraform apply has its own opinions.',
  servicemesh:
    'A service mesh gives every service a sidecar, so your latency is never lonely.',
  linux:
    'Nine outages out of ten are fixed by turning it off and on again. The tenth one needs Linux.',
  security:
    "Security is everyone's job, which is precisely why it becomes nobody's until the audit.",
  password: "The most secure password is the one even you can't remember.",
  plaintext:
    'Storing passwords in plaintext is a wonderful way to end up in the news.',
  zerotrust:
    'Zero trust means the network finally trusts no one — especially you.',
  keymgmt:
    'Encryption is the easy part. Key management is where the dreams go to die.',
  tcp: 'TCP guarantees delivery the way a toddler guarantees a nap: eventually, after several retries.',
  cors: 'CORS is the browser refusing to trust you, and honestly it usually has a point.',
  packets:
    "There is no cloud — only other people's packets taking the scenic route.",
  http200: 'HTTP 200 OK is the most confident lie an API will ever tell you.',
  ipv6: "We have been 'just about to switch to IPv6' since before half the team was born.",
  migration:
    'A database migration is a tiny, calm change that runs flawlessly everywhere except production.',
  nosql:
    'NoSQL means no schema today and six undocumented schemas by next quarter.',
  joins:
    'SQL joins are easy right up until the third table shows up uninvited.',
  acid: 'ACID compliance: four letters standing between you and a truly memorable weekend.',
  sharding:
    'Sharding splits one big problem into many small problems that quietly resent each other.',
  orm: 'An ORM saves you from SQL right until you have to read the SQL it wrote.',
  ttl: 'Every cache is correct until its TTL, at which point it becomes a very fast liar.',
  thundering:
    'When the cache expires, ten thousand requests stampede the database in perfect unison.',
  versioning:
    'There are two kinds of APIs: versioned ones, and future sources of regret.',
  rest: 'Everyone swears their API is RESTful. The HTTP verbs would like a word.',
  webhook:
    'A webhook is a promise to call you back, delivered with the reliability of a teenager.',
  pagination:
    "Skip pagination and one day your 'small' endpoint returns the entire internet.",
  ordering:
    'The two hardest problems in distributed systems: exactly-once delivery, message ordering, and exactly-once delivery.',
  splitbrain:
    'Split brain: when both halves of the cluster are absolutely certain they are the one in charge.',
  consensus:
    'Getting five servers to agree is harder than getting five engineers to agree, and that is saying a lot.',
  leader:
    'Leader election: the one election where the winner instantly becomes a single point of failure.',
  deadletter:
    'The dead-letter queue is where messages go to be ignored with dignity.',
  kafka:
    'Adding Kafka makes you a real engineer and your ops team a real insomniac.',
  eventsourcing:
    'Event sourcing: never delete data again, then regret that decision forever.',
  backpressure:
    "Backpressure is your system politely whispering 'slower, please' before it stops whispering.",
  serverless:
    "Serverless still has servers. They are simply someone else's problem and your invoice.",
  coldstart:
    'Serverless scales to infinity, and your very first user waits for the cold start to prove it.',
  cloudbill:
    'The cloud scales infinitely, and so does the bill if you forget one little cron job.',
  multiregion:
    'Multi-region failover works perfectly in the diagram and exactly once in real life.',
  objectstore:
    'Half the internet is one misconfigured storage bucket away from a very public afternoon.',
  race: 'A race condition only appears in production, in front of the customer, and never in the debugger.',
  mutex:
    'Add a lock to fix the race, add a deadlock to fix the lock. We call this progress.',
  threads:
    'Threads share memory the way roommates share a fridge: chaotically, with mysterious losses.',
  async:
    'Async/await turned callback hell into a slightly more fashionable purgatory.',
  alerts:
    "An alert nobody acts on isn't monitoring — it's expensive background noise.",
  dashboards:
    'We have forty-seven dashboards and still hear about outages first from Twitter.',
  slo: 'An SLO is a promise you make in a meeting and break at 3am.',
  pager: 'The pager stays perfectly silent right up until you sit down to eat.',
  postmortem:
    'A blameless postmortem is where everyone calmly agrees it was, once again, DNS.',
  chaos:
    "Chaos engineering: breaking production on purpose so it can't surprise you by breaking on accident.",
  greenbuild:
    'A green build is a beautiful, fragile thing that lasts right up until your next commit.',
  flaky: 'A flaky test is just a coin flip wearing a lab coat.',
  fridaydeploy:
    'Deploy on Friday and, by Saturday, the weekend has deployed you.',
  pipeline:
    'The CI pipeline is two minutes of tests and eighteen minutes of waiting for a free runner.',
  canary:
    'A canary deploy quietly sacrifices five percent of your users so the rest never find out.',
  featureflag:
    'Every feature flag is temporary, especially the ones from 2019 still living in the code.',
  coverage:
    '100% test coverage proves every line runs, not that a single one of them is correct.',
  e2e: 'End-to-end tests reliably catch everything except the thing that actually broke.',
  mocks:
    'Mock enough dependencies and you have written a lovely, thorough test for your mocks.',
  css: "CSS is easy: just center the div. We'll see you in three business days.",
  reactstate:
    'Every React app starts simple and ends with four state libraries arguing in the corner.',
  rerender:
    'Your component re-renders forty times a second and insists everything is completely fine.',
  hydration:
    'Server-side rendering is wonderfully fast until hydration shows up and redoes all the work.',
  bundle:
    'Your bundle is four megabytes because you imported an entire library to use one function.',
  naming2:
    "We named the variables 'temp', 'data', and 'manager2', and now they quietly run payroll.",
  staleComment:
    'The comment explains what the code used to do. The code now does something else entirely.',
  estimate:
    'Take your honest estimate, multiply by pi, then double it, then quietly apologize in advance.',
  legacy:
    'Legacy code is simply code that works and that nobody is brave enough to touch.',
  refactor2:
    'A two-line refactor touched forty-seven files and, somehow, broke the office printer.',
  todo: 'The oldest artifact in any codebase is the TODO comment promising to fix it soon.',
  rewrite:
    "Every 'we'll just rewrite it' is a love letter to next year's on-call engineer.",
  stackoverflow:
    'Half of senior engineering is knowing precisely which Stack Overflow answer to copy.',
  debugging:
    'Debugging is being the detective in a crime thriller where you are also the prime suspect.',
  printf:
    'The most advanced debugger ever invented is still a well-placed print statement.',
  unknownfix:
    "If it works and nobody knows why, you don't have a fix — you have a scheduled incident.",
  mlstats:
    'Machine learning is just statistics that went to a much fancier conference.',
  prompt:
    'Prompt engineering is begging, but very precisely, and calling it a discipline.',
  gputrain:
    'Training a model is five percent genius and ninety-five percent waiting on the GPU.',
  hallucinate:
    'A model that is confidently wrong is just an intern with infinite stamina.',
  bigdata:
    "Big data begins the moment 'just open it in a spreadsheet' stops being a sentence anyone says.",
  etl: 'ETL stands for Extract, Transform, and Lose-three-rows-nobody-can-quite-explain.',
  schemachange:
    'Every data pipeline is one upstream schema change away from a deeply fascinating Monday.',
  sprintplan:
    'Sprint planning: the ceremony where we cheerfully promise things our future selves will resent.',
  retro:
    "Every retrospective concludes with 'better communication', and somehow communication never improves.",
  mvp: "The 'M' in MVP secretly stands for 'more than we will ever actually have time to build'.",
  scopecreep:
    'Scope creep is just a feature request wearing a convincing trench coat.',
};
