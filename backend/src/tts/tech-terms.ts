/**
 * English system-design / software-engineering terms → Arabic-script phonetic
 * aliases, for the monolingual Arabic dialect-voice path. A dialect neural voice
 * (e.g. ar-EG-SalmaNeural) has no grapheme-to-phoneme path for Latin-script
 * English and letter-spells it (the "robotic" staccato), so each known term is
 * wrapped in SSML `<sub alias="…">` to read naturally while keeping the authentic
 * dialect for surrounding Arabic. The same map also generates a hosted W3C PLS
 * `<lexicon>` (see `buildTechTermsLexicon` + tts-lexicon.controller).
 *
 * Provenance: drafted by an Arabic-TTS linguist pass, then adversarially reviewed
 * by a native ar-EG pass (see workflow `arabic-tech-term-lexicon`). Aliases
 * transliterate the ENGLISH pronunciation (never translate: "database" →
 * "داتابيز", not "قاعدة بيانات"). They are best-effort and benefit from listening
 * QA — a wrong alias sounds off but never errors (unlike `<phoneme>`, which 400s
 * the whole request).
 *
 * NOTE: the review used the extended letter ڤ for /v/ (and may use پ/چ/گ/ژ).
 * Azure's ar-EG neural voice reads STANDARD Arabic letters reliably but can
 * mishandle these extended Persian/Urdu letters, so `normalizeArEg()` folds them
 * to their standard ar-EG approximations at load time. Edit RAW_TECH_TERM_ALIASES
 * to add/adjust terms; keys MUST be lowercase and match how the term appears in
 * prose (single- or multi-word). After editing, run the tts tests.
 */
const RAW_TECH_TERM_ALIASES: Record<string, string> = {
  // ── networking / traffic ──────────────────────────────────────────
  'load balancer': 'لُود بالانسر',
  'reverse proxy': 'رِيڤِرس بروكسي',
  'forward proxy': 'فورْوَرد بروكسي',
  proxy: 'بروكسي',
  cdn: 'سي دي إن',
  dns: 'دي إن إس',
  gateway: 'جيت وِيه',
  'api gateway': 'إيه بي آي جيت وِيه',
  bandwidth: 'باند ويدث',
  packet: 'باكِت',
  router: 'راوتر',
  firewall: 'فايَر وول',
  'ip address': 'آي بي أدرِس',
  port: 'بورت',
  socket: 'سوكِت',
  tcp: 'تي سي بي',
  udp: 'يو دي بي',
  latency: 'لايتِنسي',
  'round trip': 'راوند تريب',
  edge: 'إيدْج',
  'edge server': 'إيدْج سيرفر',
  ingress: 'إنجرِس',
  egress: 'إيجرِس',
  nat: 'نات',
  vpc: 'ڤي بي سي',
  subnet: 'صَب نِت',
  // ── datastores ────────────────────────────────────────────────────
  database: 'داتابيز',
  index: 'إندِكس',
  indexing: 'إندِكسينج',
  shard: 'شارد',
  sharding: 'شاردينج',
  partition: 'بارتيشِن',
  partitioning: 'بارتيشِنينج',
  replication: 'رِبليكيشِن',
  replica: 'رِبليكا',
  redis: 'رِيدِس',
  postgres: 'بوستجرِس',
  postgresql: 'بوستجرِس كيو إل',
  mongo: 'مونجو',
  mongodb: 'مونجو دي بي',
  mysql: 'ماي إس كيو إل',
  cassandra: 'كاساندرا',
  dynamodb: 'داينامو دي بي',
  elasticsearch: 'إيلاستيك سيرتش',
  'b-tree': 'بي تري',
  'lsm tree': 'إل إس إم تري',
  cache: 'كاش',
  caching: 'كاشينج',
  lru: 'إل آر يو',
  ttl: 'تي تي إل',
  'cache hit': 'كاش هيت',
  'cache miss': 'كاش مِس',
  'primary key': 'برايمَري كي',
  'foreign key': 'فورين كي',
  query: 'كويري',
  join: 'جويْن',
  transaction: 'ترانزاكشِن',
  acid: 'أسِد',
  normalization: 'نورمالايزيشِن',
  denormalization: 'دي نورمالايزيشِن',
  'write-ahead log': 'رايت أهيد لوج',
  'materialized view': 'ماتيريالايزد ڤيو',
  'key-value store': 'كي ڤاليو ستور',
  'blob storage': 'بلوب ستوريج',
  'data warehouse': 'داتا وير هاوس',
  'hot partition': 'هوت بارتيشِن',
  'consistent hashing': 'كونسيستِنت هاشينج',
  oltp: 'أو إل تي بي',
  olap: 'أو لاب',
  vacuum: 'ڤاكيوم',
  'bloom filter': 'بلوم فيلتر',
  // ── messaging / streaming ─────────────────────────────────────────
  kafka: 'كافكا',
  queue: 'كيو',
  'message queue': 'مِسِج كيو',
  'pub/sub': 'بَب سَب',
  publisher: 'بابليشر',
  subscriber: 'سَبسكرايبر',
  broker: 'بروكر',
  'message broker': 'مِسِج بروكر',
  event: 'إيڤِنت',
  'event-driven': 'إيڤِنت درِڤِن',
  stream: 'ستريم',
  streaming: 'ستريمينج',
  backpressure: 'باك بريشَر',
  producer: 'بروديوسر',
  consumer: 'كونسيومر',
  topic: 'توبيك',
  offset: 'أوفسِت',
  rabbitmq: 'رابِت إم كيو',
  'dead letter queue': 'دِد لِيتر كيو',
  'fan-out': 'فان آوت',
  'event sourcing': 'إيڤِنت سورسينج',
  'at-least-once': 'أت ليست وَنس',
  'exactly-once': 'إجزاكتلي وَنس',
  // ── infra / containers ────────────────────────────────────────────
  docker: 'دوكر',
  kubernetes: 'كوبرنيتيس',
  k8s: 'كيه إيتس',
  container: 'كونتينر',
  containerization: 'كونتينرايزيشِن',
  pod: 'بود',
  node: 'نُود',
  cluster: 'كلَستر',
  vm: 'ڤي إم',
  'virtual machine': 'ڤيرتشوال ماشين',
  serverless: 'سيرفرلِس',
  lambda: 'لامدا',
  image: 'إيمِدج',
  orchestration: 'أوركيستريشِن',
  helm: 'هيلم',
  terraform: 'تيرافورم',
  infrastructure: 'إنفراستراكتشَر',
  sidecar: 'سايد كار',
  'service mesh': 'سيرفِس ميش',
  daemon: 'ديمون',
  // ── scaling / performance ─────────────────────────────────────────
  throughput: 'ثرو بُوت',
  'horizontal scaling': 'هورِزونتال سكيلينج',
  'vertical scaling': 'ڤيرتيكال سكيلينج',
  scaling: 'سكيلينج',
  'scale out': 'سكيل آوت',
  'scale up': 'سكيل أب',
  autoscaling: 'أوتو سكيلينج',
  bottleneck: 'بوتِل نِك',
  qps: 'كيو بي إس',
  rps: 'آر بي إس',
  p99: 'بي ناينتي ناين',
  p95: 'بي ناينتي فايڤ',
  percentile: 'بيرسِنتايل',
  throttling: 'ثروتلينج',
  capacity: 'كاباسيتي',
  workload: 'وورك لُود',
  benchmark: 'بِنش مارك',
  'warm-up': 'وورم أب',
  'cold start': 'كولد ستارت',
  scalability: 'سكيلابيليتي',
  // ── reliability ───────────────────────────────────────────────────
  failover: 'فيل أوڤَر',
  quorum: 'كورُم',
  consensus: 'كونسينسَس',
  idempotent: 'آيدمبوتِنت',
  idempotency: 'آيدمبوتِنسي',
  'circuit breaker': 'سيركِت بريكر',
  retry: 'ري تراي',
  sla: 'إس إل إيه',
  slo: 'إس إل أو',
  sli: 'إس إل آي',
  availability: 'أڤيلابيليتي',
  consistency: 'كونسيستِنسي',
  'eventual consistency': 'إيڤِنتشوال كونسيستِنسي',
  'strong consistency': 'سترونج كونسيستِنسي',
  'cap theorem': 'كاب ثيورِم',
  'fault tolerance': 'فولت توليرَنس',
  redundancy: 'ريدَندَنسي',
  'high availability': 'هاي أڤيلابيليتي',
  'single point of failure': 'سينجل بوينت أوف فيليور',
  heartbeat: 'هارت بيت',
  'leader election': 'ليدر إليكشِن',
  raft: 'رافت',
  paxos: 'باكسوس',
  'graceful degradation': 'جريسفول ديجريديشِن',
  'exponential backoff': 'إكسبونينشال باك أوف',
  checkpoint: 'تشيك بوينت',
  'split brain': 'سبليت برِين',
  timeout: 'تايم آوت',
  // ── security / auth ───────────────────────────────────────────────
  token: 'توكِن',
  jwt: 'جيه دبليو تي',
  oauth: 'أو أوث',
  tls: 'تي إل إس',
  ssl: 'إس إس إل',
  hashing: 'هاشينج',
  hash: 'هاش',
  encryption: 'إنكريبشِن',
  session: 'سيشِن',
  'api key': 'إيه بي آي كي',
  authentication: 'أوثِنتيكيشِن',
  authorization: 'أوثورايزيشِن',
  salt: 'سولت',
  bcrypt: 'بي كريبت',
  certificate: 'سيرتيفيكِت',
  sso: 'إس إس أو',
  'refresh token': 'ريفرِش توكِن',
  'access token': 'أكسِس توكِن',
  cors: 'كورس',
  rbac: 'آر باك',
  // ── api / protocols ───────────────────────────────────────────────
  api: 'إيه بي آي',
  rest: 'رِست',
  restful: 'رِست فول',
  graphql: 'جراف كيو إل',
  grpc: 'جي آر بي سي',
  http: 'إتش تي تي بي',
  https: 'إتش تي تي بي إس',
  websocket: 'وِب سوكِت',
  endpoint: 'إند بوينت',
  payload: 'بيلُود',
  webhook: 'وِب هوك',
  'rate limiter': 'رِيت ليميتر',
  'rate limiting': 'رِيت ليميتينج',
  json: 'جيسون',
  xml: 'إكس إم إل',
  request: 'ريكوِست',
  response: 'رِسبونس',
  polling: 'بولينج',
  'long polling': 'لونج بولينج',
  'server-sent events': 'سيرفر سِنت إيڤِنتس',
  'idempotency key': 'آيدمبوتِنسي كي',
  pagination: 'باجينيشِن',
  // ── observability ─────────────────────────────────────────────────
  logging: 'لوجينج',
  logs: 'لوجز',
  metrics: 'ميتريكس',
  tracing: 'تريسينج',
  'distributed tracing': 'ديستريبيوتِد تريسينج',
  monitoring: 'مونيتورينج',
  dashboard: 'داش بورد',
  alerting: 'أليرتينج',
  observability: 'أوبزيرڤابيليتي',
  prometheus: 'بروميثيوس',
  grafana: 'جرافانا',
  telemetry: 'تيليميتري',
  span: 'سبان',
  'health check': 'هيلث تشيك',
  // ── cloud ─────────────────────────────────────────────────────────
  aws: 'إيه دبليو إس',
  s3: 'إس ثري',
  ec2: 'إي سي تو',
  cloudfront: 'كلاود فرونت',
  region: 'ريجِن',
  'availability zone': 'أڤيلابيليتي زون',
  rds: 'آر دي إس',
  cloud: 'كلاود',
  'multi-region': 'مالتي ريجِن',
  'data center': 'داتا سنتر',
  'object storage': 'أوبجِكت ستوريج',
  // ── general SWE ───────────────────────────────────────────────────
  backend: 'باك إند',
  frontend: 'فرونت إند',
  microservices: 'مايكرو سيرڤيسِز',
  microservice: 'مايكرو سيرڤِس',
  monolith: 'مونوليث',
  schema: 'سكيما',
  pipeline: 'بايب لاين',
  deploy: 'ديبلوي',
  deployment: 'ديبلويمِنت',
  rollback: 'رول باك',
  framework: 'فريم وورك',
  server: 'سيرفر',
  client: 'كلاينت',
  service: 'سيرفِس',
  middleware: 'ميدِل وير',
  runtime: 'رَن تايم',
  thread: 'ثرِد',
  async: 'أيسِنك',
  concurrency: 'كونكَرِنسي',
  sql: 'إس كيو إل',
  nosql: 'نو إس كيو إل',
  orm: 'أو آر إم',
  'ci/cd': 'سي آي سي دي',
  git: 'جيت',
  'blue-green deployment': 'بلو جرين ديبلويمِنت',
  'canary deployment': 'كاناري ديبلويمِنت',
  'feature flag': 'فيتشَر فلاج',
  'design pattern': 'ديزاين باترن',
  'trade-off': 'تريد أوف',
  stateless: 'ستيت لِس',
  stateful: 'ستيت فول',
  'write path': 'رايت باث',
  'read path': 'رِيد باث',
  'distributed system': 'ديستريبيوتِد سيستِم',
  saga: 'ساجا',
  'two-phase commit': 'تو فِيز كوميت',
  cqrs: 'سي كيو آر إس',
};

/** Fold extended Persian/Urdu letters to standard ar-EG approximations. */
function normalizeArEg(alias: string): string {
  return alias
    .replace(/ڤ/g, 'ف') // /v/ → ف
    .replace(/پ/g, 'ب') // /p/ → ب
    .replace(/چ/g, 'تش') // /tʃ/ → تش
    .replace(/گ/g, 'ج') // /g/ → ج
    .replace(/ژ/g, 'ج'); // /ʒ/ → ج
}

/** Term → Arabic-script alias, normalized for ar-EG neural playback. */
export const TECH_TERM_ALIASES: Record<string, string> = Object.fromEntries(
  Object.entries(RAW_TECH_TERM_ALIASES).map(([en, ar]) => [
    en,
    normalizeArEg(ar),
  ]),
);

export const TECH_TERM_COUNT = Object.keys(TECH_TERM_ALIASES).length;

/** Escape text for safe inclusion in an SSML/XML document. */
export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Multi-word phrases first (longest match wins); whole-term only (not inside a
// larger Latin word). Lookbehind/lookahead exclude adjacent Latin letters/digits
// so e.g. "service" inside "microservices" or "rest" inside "interest" is left alone.
const TECH_TERM_REGEX = new RegExp(
  `(?<![A-Za-z0-9])(${Object.keys(TECH_TERM_ALIASES)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})(?![A-Za-z0-9])`,
  'gi',
);

/**
 * Escape text for SSML AND wrap recognized English tech terms in `<sub>` so a
 * monolingual Arabic voice pronounces them naturally. Only the literal text
 * segments are XML-escaped; the `<sub>` tags we emit are intentionally raw.
 */
export function escapeXmlWithTermRescue(text: string): string {
  let out = '';
  let last = 0;
  TECH_TERM_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TECH_TERM_REGEX.exec(text)) !== null) {
    const term = m[0];
    const alias = TECH_TERM_ALIASES[term.toLowerCase()];
    out += escapeXml(text.slice(last, m.index));
    out += `<sub alias='${escapeXml(alias)}'>${escapeXml(term)}</sub>`;
    last = m.index + term.length;
  }
  out += escapeXml(text.slice(last));
  return out;
}

/**
 * Generate a W3C Pronunciation Lexicon (PLS) document from the term map, for
 * teams that prefer a hosted Azure `<lexicon uri>` (updatable without a redeploy).
 * Served live by tts-lexicon.controller so it never drifts from this map. NOTE:
 * Azure grapheme matching in a hosted lexicon is case-sensitive, so this is a
 * convenience/extension — the inline `<sub>` path above is the primary, always-on,
 * case-insensitive mechanism.
 */
export function buildTechTermsLexicon(locale = 'ar-EG'): string {
  const lexemes = Object.entries(TECH_TERM_ALIASES)
    .map(
      ([en, ar]) =>
        `  <lexeme><grapheme>${escapeXml(en)}</grapheme><alias>${escapeXml(ar)}</alias></lexeme>`,
    )
    .join('\n');
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<lexicon version="1.0" xmlns="http://www.w3.org/2005/01/pronunciation-lexicon" ` +
    `alphabet="ipa" xml:lang="${escapeXml(locale)}">\n` +
    `${lexemes}\n` +
    `</lexicon>\n`
  );
}
