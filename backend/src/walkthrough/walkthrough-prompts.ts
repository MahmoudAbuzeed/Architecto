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
the topic. Prioritize clarity over depth. Use vivid analogies and small,
concrete examples. Celebrate "aha" moments in the narration.`,
    stepCount: 'Emit exactly 8 to 10 steps.',
    structuralRules: `Structure: (1) hook — why this topic matters in daily
life, (2) a baseline "naive" design that works at small scale, (3-7) progressive
improvements, each introducing one new concept, (8-10) recap + one "where to
go next" pointer. Never front-load vocabulary; introduce terms only when the
diagram demands them.`,
    narrationVoice: `Voice: friendly mentor. Short sentences. Avoid jargon
unless you define it on the same step. Use analogies like "think of this
like…" once or twice.`,
  },
  interview: {
    guidance: `Audience: candidates actively practicing system design
interviews. Assume they know the basics. Focus on tradeoffs, decision
rationale, and the common follow-up questions an interviewer would ask.`,
    stepCount: 'Emit exactly 10 to 12 steps.',
    structuralRules: `Structure: (1) hook framing the prompt the way an
interviewer would pose it, (2) requirements gathering (functional + non-
functional), (3) baseline design, (4-9) iterative refinements — each step
names the tradeoff being resolved ("read-heavy vs write-heavy", "consistency
vs availability"), (10-12) scale targets, failure modes, and a recap. Every
step ending in a design decision should include the tradeoff explicitly.`,
    narrationVoice: `Voice: senior engineer thinking aloud. Use "we would…"
framing. Name the tradeoff first, then the decision. Reference common
real-world benchmarks when relevant (e.g., "at a million QPS…").`,
  },
  enterprise: {
    guidance: `Audience: engineers upskilling for production work at real
scale. Assume advanced baseline. Emphasize observability, reliability,
cost, compliance, and real failure modes seen in production.`,
    stepCount: 'Emit exactly 10 to 12 steps.',
    structuralRules: `Structure: (1) hook framing the production risk, (2) SLO
/ SLA expectations, (3) baseline architecture, (4-8) reliability and
observability layers (health checks, metrics, tracing, alerting), (9-10)
failure modes and degradation strategy, (11-12) cost and compliance recap.
At least one step must explicitly name a metric (latency p99, error rate,
cost per request, etc.).`,
    narrationVoice: `Voice: staff-level engineer reviewing a design doc. Dry,
precise, outcome-focused. Prefer concrete numbers over vague phrases. Call
out what you'd page on.`,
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
  "narration": "Plain text, 40-80 words, conversational, TTS-safe.",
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
- \`narration\` is read aloud by TTS. Keep it 40–80 words, natural, flowing.
- NEVER include markdown, code blocks, bullet lists, URLs, or emoji.
- Do NOT number steps in the narration ("Step 1…") — the UI shows a counter.

### Diagram delta rules (CRITICAL)
- Every step MUST include \`diagramDelta\` (may be an empty object \`{}\` only
  for the very first hook step or the final recap step).
- \`addNodes\` appends new nodes to the running diagram. Node IDs MUST be
  kebab-case, unique across the entire walkthrough, and never reused.
- \`addEdges\` appends new edges. Each edge's \`source\` and \`target\` MUST
  reference a node ID that was added in THIS step or a PREVIOUS step. Never
  reference a future node.
- \`highlightNodes\` lists IDs (from previous or current steps) that should
  glow this step to draw the viewer's attention to what the narration is
  discussing.
- Introduce 1–3 new nodes per step. Don't dump the whole diagram in step 1.
- Design the build order so the diagram grows in a way that matches how a
  human would explain the system — start with the entry point, then add
  downstream components, then supporting infrastructure.
- Do NOT output a JSON array of steps. Each step is its own
  <<STEP>>...<<END>> block, no text between them.

### Checkpoint rules
- \`checkpoint\` is OPTIONAL on every step. Include it on exactly 2 or 3
  steps out of the whole walkthrough — the ones where a concept just got
  explained and a viewer should actively verify their understanding.
- Never attach a checkpoint to the first hook step or the final recap step.
- MCQ checkpoints have exactly 3 or 4 options. Exactly ONE is correct.
- \`correctIndex\` is 0-based into the \`options\` array.
- The \`explanation\` must justify the correct answer and briefly note why
  the others are wrong. Keep it 2–3 sentences.
- When a step has no checkpoint, OMIT the \`checkpoint\` field entirely.
  Do not emit \`"checkpoint": null\`.

### Example 1 — "Caching Strategies" (truncated to 3 steps)

<<STEP>>
{
  "stepIndex": 0,
  "narration": "Imagine your app hits the database for every single read. It works at first, but as traffic grows, the database becomes the bottleneck. Caching is how we teach the system to remember recent answers so we don't have to ask the database again and again. Let's build it up.",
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
  "narration": "Now we add the database. Every request from the client travels through the API to the database, and every read is a round trip. This is fine when traffic is low, but it's exactly where the bottleneck forms as you scale up to thousands of requests per second.",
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
  "narration": "Here's the magic moment. We drop a cache in front of the database. The API checks the cache first, and only falls through to the database on a miss. Popular data lives in memory, so most requests never touch disk. That single layer can cut your database load by more than ninety percent.",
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

### Example 2 — "Load Balancing" (single step)

<<STEP>>
{
  "stepIndex": 0,
  "narration": "A single server can only handle so much traffic. When it gets busy, response times climb and users start dropping. A load balancer sits in front of multiple identical servers and spreads incoming requests across them, so no single machine gets overwhelmed. Think of it as a host seating guests across the dining room.",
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
