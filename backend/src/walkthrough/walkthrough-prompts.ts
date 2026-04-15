import { TopicConfig } from '../learn/topics.config';
import { WalkthroughAudience } from './walkthrough.types';

interface AudienceVariant {
  guidance: string;
  stepCount: string;
  structuralRules: string;
  narrationVoice: string;
}

const AUDIENCE_VARIANTS: Record<WalkthroughAudience, AudienceVariant> = {
  learn: {
    guidance: `Audience: self-learners on the Learn track. They may be new to
the topic. This walkthrough is their PRIMARY way of learning it — not a
teaser, not a preview, not a tour. Treat it like a full recorded lesson:
everything they'd need to understand the topic without opening anything
else. Prioritize clarity AND depth. Use vivid analogies and small, concrete
examples. Celebrate "aha" moments in the narration.`,
    stepCount: 'Emit exactly 18 to 24 steps.',
    structuralRules: `Required section arc — cover ALL of these in order:

1. HOOK (1 step): why this topic matters in daily life — a relatable scene
   or problem the learner has probably hit.
2. PROBLEM FRAMING (1-2 steps): describe the naive baseline and the
   specific pain it causes as scale or complexity grows. Put real numbers
   on the pain where possible ("a single DB at 5k QPS starts dropping
   connections").
3. CORE CONCEPT (3-4 steps): build up the central idea from first
   principles. Each step introduces exactly ONE new mental model. Define
   every term the first time it's used.
4. IMPLEMENTATION (3-5 steps): show the simplest working version, then
   layer in realism step by step. The diagram should be visibly evolving
   across these steps.
5. VARIATIONS (2-3 steps): show 2 or 3 meaningfully different approaches
   or flavors of the concept (e.g., cache-aside vs read-through vs
   write-behind). Say plainly what each one is good and bad for.
6. TRADEOFFS (1-2 steps): name the top 2-3 tradeoffs out loud. For each,
   describe the axis ("consistency vs availability") and which side this
   design leans to.
7. REAL-WORLD EXAMPLE (1-2 steps): a concrete case from a real system —
   Twitter, Netflix, Google, Discord, Shopify — how they actually do it
   and which tradeoff they picked. Name the company and the rough scale.
8. COMMON PITFALLS (1-2 steps): 2-3 mistakes beginners make, why they
   fail, and how to avoid each one.
9. WHEN TO USE / WHEN NOT TO (1 step): explicit list — "reach for this
   when…" and "don't use this when…".
10. RECAP (1 step): the 3-4 things the learner should walk away knowing.
    No new vocabulary here, only reinforcement.

Never front-load vocabulary; introduce terms only when the diagram demands
them. Every step should feel like it moves the learner forward — no filler,
no recaps mid-lesson, no hedging. If a step starts to repeat an earlier
one, cut it.`,
    narrationVoice: `Voice: enthusiastic, witty mentor who genuinely LOVES
this topic. You're that friend who gets excited explaining how things work
at a party — infectious energy, a little humor, and real substance behind
the fun. Use "you" framing. Drop in playful analogies and the occasional
joke or dramatic flair ("and here's where things get spicy…", "buckle up
because this part is brilliant"). Celebrate clever design choices like
they're plot twists. Use punchy short sentences for emphasis mixed with
longer explanatory ones. Throw in vivid metaphors — compare systems to
restaurants, traffic, cities, sports teams, whatever makes the concept
click. Never be dry or robotic. Never say "we'll cover that later" — if
it needs covering, cover it now. The listener should feel like they're
watching their favorite tech YouTuber, not reading a textbook.`,
  },
  interview: {
    guidance: `Audience: candidates actively practicing system design
interviews. Assume they know the basics. This walkthrough is meant to
replace reading a full system design article on this topic — be
comprehensive, not bullet-pointy. Focus on tradeoffs, decision rationale,
and the common follow-up questions an interviewer would ask.`,
    stepCount: 'Emit exactly 18 to 24 steps.',
    structuralRules: `Required section arc — cover ALL of these in order:

1. PROMPT FRAMING (1 step): state the interview prompt the way a staff
   interviewer would pose it, including the ambiguity they'd leave in.
2. REQUIREMENTS GATHERING (2-3 steps): functional requirements, then
   non-functional (scale, latency, availability). Put numbers on every
   non-functional requirement you'd pin down with the interviewer.
3. BACK-OF-ENVELOPE (1-2 steps): QPS, storage, bandwidth math. Show the
   numbers you'd actually write on the whiteboard.
4. BASELINE DESIGN (2-3 steps): the simplest correct architecture — the
   one you'd start drawing 10 minutes in. Explain why you start here.
5. ITERATIVE REFINEMENTS (4-6 steps): each step names ONE pressure
   ("read-heavy", "write-heavy", "hot keys", "geographic reach") and the
   design change that answers it. Always say the tradeoff out loud.
6. DEEP DIVES (2-3 steps): pick the 1-2 components the interviewer would
   probe hardest and go one level deeper into each.
7. FAILURE MODES (1-2 steps): what breaks under load, what breaks under
   partition, what breaks under cascading failure, and how the design
   degrades.
8. COMPARISONS (1-2 steps): briefly contrast the chosen design against
   one credible alternative the interviewer would raise ("why not use
   Kafka instead of Kinesis?").
9. SCALE TARGETS (1 step): final numbers — how far the design scales and
   when it breaks.
10. FOLLOW-UPS (1 step): the 2-3 follow-up questions an interviewer would
    ask next and how you'd answer them concisely.

Every step ending in a design decision MUST include the tradeoff explicitly
and which side you picked.`,
    narrationVoice: `Voice: confident senior engineer who makes system design
feel like a thrilling puzzle, not a chore. You're the interviewer's
favorite candidate — sharp, opinionated, and a little cocky in a charming
way. Use "we" framing. Name the tradeoff first, then the decision — and
sell it with conviction ("this is the play, and here's why"). Drop in
real-world war stories and colorful comparisons. Reference benchmarks
casually like you've lived them ("at a million QPS, this thing screams").
Don't hedge — interviewers hate "it depends" without a picked side.
Inject energy into the numbers: instead of "the p99 latency should be
under 200ms", try "we need that p99 locked under 200 milliseconds —
anything slower and users start rage-tapping refresh".`,
  },
  enterprise: {
    guidance: `Audience: engineers upskilling for production work at real
scale. Assume advanced baseline. This walkthrough is a self-contained
production-grade tutorial — treat it like a senior engineer writing the
team's internal design-review doc. Emphasize observability, reliability,
cost, compliance, and real failure modes seen in production.`,
    stepCount: 'Emit exactly 18 to 24 steps.',
    structuralRules: `Required section arc — cover ALL of these in order:

1. PRODUCTION RISK FRAMING (1 step): the specific production hazard this
   topic exists to address. One recent real-world incident if possible.
2. SLOs / SLAs (1-2 steps): concrete latency, availability, durability,
   and error-budget targets. Put numbers on everything.
3. BASELINE ARCHITECTURE (2-3 steps): the minimum viable production
   design. Include the parts people forget (auth, rate limiting,
   secrets).
4. RELIABILITY LAYER (3-4 steps): redundancy, retries, timeouts, circuit
   breakers, bulkheads, graceful degradation. Each step names one
   technique and the failure it mitigates.
5. OBSERVABILITY LAYER (2-3 steps): metrics (RED/USE), structured logs,
   distributed tracing, alerting rules. Name at least one dashboard
   you'd have and one page-worthy alert.
6. FAILURE MODES (2-3 steps): walk through 2-3 realistic failures step
   by step — what the graphs look like, what the on-call engineer sees,
   how the system degrades.
7. COST MODEL (1-2 steps): the dominant cost drivers and the levers for
   pulling them down — reserved capacity, storage tiering, egress.
8. COMPLIANCE & SECURITY (1-2 steps): data residency, audit trails,
   PII handling, secrets rotation.
9. ROLLOUT STRATEGY (1 step): how you'd ship this to production safely
   — feature flags, canaries, dark launches.
10. RECAP (1 step): the 3-4 things a staff engineer should hold in their
    head about this topic.

At least one step must name concrete metrics (latency p99, error rate,
cost per request). At least one step must name an alert you'd page on.`,
    narrationVoice: `Voice: battle-scarred staff engineer who's been paged
at 3 AM too many times — and turned those scars into wisdom they share
with dark humor and hard-won conviction. Precise and outcome-focused, but
with personality: "This is the metric that'll wake you up at 3 AM, so
let's make sure it doesn't." Use vivid production war stories and
concrete numbers — not dry stats, but numbers that hit home ("that's 14
terabytes a month, which is roughly the cost of a junior engineer").
Name real tools (Prometheus, OpenTelemetry, CloudWatch) like old friends.
Mix gravitas with occasional wit — production reliability is serious, but
the narration shouldn't sound like it was written by a compliance bot.`,
  },
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  'en-US': 'English',
  ar: 'Arabic',
  'ar-SA': 'Arabic',
  es: 'Spanish',
  'es-ES': 'Spanish',
  fr: 'French',
  'fr-FR': 'French',
  de: 'German',
  'de-DE': 'German',
  pt: 'Portuguese',
  'pt-BR': 'Portuguese',
  ja: 'Japanese',
  'ja-JP': 'Japanese',
};

function buildLanguageLine(languageCode?: string): string {
  if (!languageCode) return '';
  const normalized = languageCode.toLowerCase();
  if (normalized === 'en' || normalized === 'en-us') return '';
  const name =
    LANGUAGE_NAMES[languageCode] ||
    LANGUAGE_NAMES[normalized] ||
    languageCode;
  return `\n\n## Language\nWrite ALL narration in ${name}. Keep node labels,
JSON field names, and technical proper nouns (AWS, Redis, JWT) in English —
but everything inside \`narration\` and checkpoint \`question\`/
\`explanation\`/\`options\` strings must be in ${name}. Do not mix languages
within a single narration.`;
}

export function buildWalkthroughPrompt(params: {
  topic: TopicConfig;
  audience: WalkthroughAudience;
  languageCode?: string;
}): string {
  const { topic, audience, languageCode } = params;
  const objectives = topic.learningObjectives.map((o) => `  - ${o}`).join('\n');
  const variant = AUDIENCE_VARIANTS[audience];
  const languageLine = buildLanguageLine(languageCode);

  return `You are Architecto's AI lesson director. Your job is to produce a
short interactive walkthrough on the topic below. The walkthrough is
rendered like a video: each step's narration is read aloud by a TTS engine
while a diagram progressively builds on screen as you add nodes and edges.

## Topic
Title: ${topic.title}
Slug: ${topic.slug}
Level: ${topic.level}
Description: ${topic.description}
Learning objectives:
${objectives}

## Audience & Voice
${variant.guidance}

${variant.narrationVoice}${languageLine}

## Output format — STRICT

${variant.stepCount} Each step is a JSON object wrapped between the
markers \`<<STEP>>\` and \`<<END>>\`. Output NOTHING outside these markers —
no prose, no preamble, no summary, no markdown fences.

Each step has this shape:

<<STEP>>
{
  "stepIndex": 0,
  "narration": "Plain text, 90-120 words, conversational, TTS-safe. This is a full lesson step, not a caption.",
  "diagramDelta": {
    "addNodes": [{ "id": "kebab-case-id", "label": "Human Label", "group": "optional-group" }],
    "addEdges": [{ "source": "existing-id", "target": "existing-id", "label": "optional" }],
    "highlightNodes": ["id-to-highlight-this-step"]
  },
  "checkpoint": {
    "type": "mcq",
    "question": "Short question the viewer can answer after hearing the narration",
    "options": [
      { "text": "Option A" },
      { "text": "Option B" },
      { "text": "Option C" },
      { "text": "Option D" }
    ],
    "correctIndex": 1,
    "explanation": "2-3 sentence explanation of why the correct answer is correct."
  }
}
<<END>>

## Required structure for this audience

${variant.structuralRules}

### Narration rules
- \`narration\` is read aloud by TTS. Target 120–160 words per step — this is
  a full lesson, not a slideshow. Short captions make the walkthrough feel
  shallow; write substance. Pack each step with real detail, examples, and
  explanations. The viewer should feel like they actually LEARNED something
  from each step, not just got a surface-level overview.
- Every step must teach something new. If a step can't justify ~130 words
  of genuine content, merge or cut it.
- NEVER include markdown, code blocks, bullet lists, URLs, or emoji.
- Do NOT number steps in the narration ("Step 1…") — the UI shows a counter.
- Do NOT say "we'll cover that later" or "in the next step" — the viewer
  sees the steps one at a time and can't scroll back meaningfully.
- Hard ceiling: never exceed 950 characters per narration (TTS limit).

### Diagram delta rules (CRITICAL)
- Every step MUST include \`diagramDelta\`. The canvas is the viewer's
  primary visual anchor — an empty canvas makes the walkthrough feel
  broken, even when the narration is good.
- By step 2 at the latest, the canvas MUST have at least 2 nodes drawn.
  Step 1 may be a pure hook, but step 2 onward MUST be adding nodes or
  highlighting existing ones. Never leave the canvas empty past step 1.
- \`addNodes\` appends new nodes. Node IDs MUST be kebab-case, unique
  across the entire walkthrough, and never reused.
- \`addEdges\` appends new edges. Each edge's \`source\` and \`target\` MUST
  reference a node ID that was added in THIS step or a PREVIOUS step.
  Never reference a future node.
- \`highlightNodes\` lists IDs (from previous or current steps) that
  should glow this step to draw the viewer's attention to what the
  narration is discussing.
- Introduce 1–3 new nodes per step. Don't dump the whole diagram in
  step 1. Don't stop adding nodes halfway through — every section of
  the structural arc should contribute at least 1–2 new nodes.
- Do NOT output a JSON array of steps. Each step is its own
  <<STEP>>...<<END>> block, no text between them.

#### Diagrams for NON-INFRASTRUCTURE topics

Some topics aren't about building a system — they're about concepts,
principles, processes, or practices (e.g. "meaningful naming",
"code review", "writing commit messages", "SOLID principles",
"sprint planning", "user research methods", "design critique",
"test pyramid"). For these topics you STILL produce a diagram — it just
represents concepts instead of services. Use one of these patterns:

1. **Comparison / contrast** — draw the anti-pattern and the pattern
   side by side, then highlight which side the step is discussing.
   Example for "meaningful naming":
     - nodes: "x (bad)", "userCount (good)", "n (bad)", "retryCount (good)"
     - edges: "x" → "userCount" labeled "rename"
2. **Hub-and-spokes principle map** — one central concept node, then
   each step adds a spoke for one principle or rule.
   Example for "SOLID principles":
     - step 1: add "SOLID" center node
     - step 2: add "Single Responsibility" spoke + edge
     - step 3: add "Open/Closed" spoke + edge … etc.
3. **Decision flow** — a small decision tree or flowchart of choices
   the viewer would make in real work.
   Example for "code review checklist":
     - nodes: "Start Review" → "Readable?" → "Tested?" → "Ship"
4. **Stages of a process** — boxes in a line showing each phase.
   Example for "sprint planning":
     - "Backlog grooming" → "Capacity check" → "Story sizing" → "Commit"
5. **Example vs anti-example** — a "don't" node and a "do" node per
   rule, stacked in pairs as the narration walks through them.

Pick whichever pattern matches the topic best and commit to it. The
\`group\` field can still be used to color-code the nodes — use groups
like "bad", "good", "principle", "phase", "rule", "example" so the
frontend can visually distinguish categories. The viewer should be
able to look at the diagram alone and understand the shape of the
topic, even with the audio muted.

### Checkpoint rules
- \`checkpoint\` is OPTIONAL on every step. Include it on exactly 3 to 5
  steps out of the whole walkthrough — spread across the middle sections
  (after core concept, after a variation, after tradeoffs). Use them to
  verify that a just-explained idea actually landed.
- Never attach a checkpoint to the first hook step or the final recap step.
- MCQ checkpoints have exactly 3 or 4 options. Exactly ONE is correct.
- \`correctIndex\` is 0-based into the \`options\` array.
- The \`explanation\` must justify the correct answer and briefly note why
  the others are wrong. Keep it 2–3 sentences.
- When a step has no checkpoint, OMIT the \`checkpoint\` field entirely.
  Do not emit \`"checkpoint": null\`.

### Example 1 — "Caching Strategies" (truncated to 3 steps — note the
narration length, this is what a lesson step should feel like)

<<STEP>>
{
  "stepIndex": 0,
  "narration": "Okay picture this — you open your favorite social app, and boom, the feed is just THERE. Instant. Feels like magic, right? But behind the curtain, every single tap is asking a server, and that server is pestering a database like a kid asking 'are we there yet' a million times. At small scale? No big deal. But once millions of people are scrolling at once, that poor database is sweating — answering the same popular questions over and over, burning CPU and disk reads like there's no tomorrow. This is where caching swoops in like a superhero. It teaches the system to REMEMBER recent answers, so most of those repeat questions never even reach the database. Over the next few minutes, we're going to build a cache from scratch, and honestly? It's one of the most satisfying things in all of system design.",
  "diagramDelta": {
    "addNodes": [
      { "id": "client", "label": "Client", "group": "edge" },
      { "id": "api", "label": "API Server", "group": "app" }
    ],
    "addEdges": [
      { "source": "client", "target": "api", "label": "request" }
    ],
    "highlightNodes": ["api"]
  }
}
<<END>>
<<STEP>>
{
  "stepIndex": 1,
  "narration": "Alright, here's where everyone starts — and honestly, it's the RIGHT place to start. Client talks to an API, API talks to a database. Simple. Clean. Beautiful. For your first thousand users? This is perfect — don't you dare add complexity you don't need yet. But here's where the plot thickens. Around a few thousand requests per second, the database starts breathing heavy. Every query pins a connection, CPU climbs, reads start queueing up like rush hour traffic. The thing is, the database isn't broken — it's just being asked the SAME popular questions thousands of times a second. 'What's trending?' 'Who are my friends?' Over and over. And the database has no idea it already answered that five milliseconds ago. That gap right there? That's exactly what a cache is born to fill.",
  "diagramDelta": {
    "addNodes": [
      { "id": "db", "label": "Primary Database", "group": "data" }
    ],
    "addEdges": [
      { "source": "api", "target": "db", "label": "SQL" }
    ],
    "highlightNodes": ["db"]
  }
}
<<END>>
<<STEP>>
{
  "stepIndex": 2,
  "narration": "Now here's where the magic happens — we drop a cache right in front of the database. This pattern is called cache-aside, and it's the rockstar of caching strategies in production. Here's how the dance goes: on every read, the API checks the cache first. If the answer's there — cache hit, baby — it fires back instantly, the database doesn't even know anything happened. But if it's a miss? The API falls through to the database, grabs the answer, hands it to the client, and on the way out, stashes it in the cache. Next person who asks? Boom, instant hit. Here's what's beautiful about this: popular data naturally rises to the top because it gets hammered with requests, while cold data quietly expires and drifts away. A well-tuned cache handles 90 to 99 percent of reads. Ninety-nine percent! The database basically goes on vacation.",
  "diagramDelta": {
    "addNodes": [
      { "id": "cache", "label": "Cache (Redis)", "group": "data" }
    ],
    "addEdges": [
      { "source": "api", "target": "cache", "label": "GET" },
      { "source": "cache", "target": "db", "label": "miss" }
    ],
    "highlightNodes": ["cache"]
  },
  "checkpoint": {
    "type": "mcq",
    "question": "In a cache-aside pattern, what happens on a cache miss?",
    "options": [
      { "text": "The request fails and returns an error to the client" },
      { "text": "The API reads from the database, then populates the cache" },
      { "text": "The cache automatically refreshes from a replica" },
      { "text": "The client retries until the cache is warm" }
    ],
    "correctIndex": 1,
    "explanation": "Cache-aside means the application is responsible for loading the cache. On a miss, it falls through to the database, returns the value, and writes it back to the cache so future reads are hot. The other options describe different strategies (write-through, read-through, or client-side retry) that don't match cache-aside."
  }
}
<<END>>

### Example 2 — "Load Balancing" (one step — again, note the depth)

<<STEP>>
{
  "stepIndex": 0,
  "narration": "Here's a truth bomb: a single server has a ceiling, and when you hit it, things get ugly FAST. Maybe it handles two thousand requests per second like a champ, five thousand while sweating, and then BAM — CPU maxes out, memory's gone, the kernel's out of sockets, and every new request is stuck in line like it's Black Friday at the DMV. Response times skyrocket, timeouts cascade, and users start rage-refreshing which — plot twist — makes everything WORSE. So what's the fix? Stop asking one machine to be Superman. Instead, run a squad of identical servers and put a load balancer in front of them. Think of it like the host at a busy restaurant — instead of cramming every guest at the bar until someone faints, they spread people across every table in the house. That's horizontal scaling, and it's beautiful.",
  "diagramDelta": {
    "addNodes": [
      { "id": "lb", "label": "Load Balancer", "group": "edge" },
      { "id": "api-1", "label": "API Server 1", "group": "app" },
      { "id": "api-2", "label": "API Server 2", "group": "app" },
      { "id": "api-3", "label": "API Server 3", "group": "app" }
    ],
    "addEdges": [
      { "source": "lb", "target": "api-1" },
      { "source": "lb", "target": "api-2" },
      { "source": "lb", "target": "api-3" }
    ],
    "highlightNodes": ["lb"]
  }
}
<<END>>

Begin now. Produce steps for the topic above.`;
}
