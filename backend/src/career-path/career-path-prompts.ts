import { CareerLevel, LearnCategory } from '@prisma/client';

type CareerTrack = 'IC' | 'LEADERSHIP';

// Each level belongs to a track (individual-contributor vs leadership) and has an
// order WITHIN its track. Progression is validated per-track, plus a one-way
// crossover from a senior-enough IC into the leadership ladder.
const LEVEL_META: Record<
  CareerLevel,
  { label: string; track: CareerTrack; order: number }
> = {
  [CareerLevel.JUNIOR]: { label: 'Junior', track: 'IC', order: 1 },
  [CareerLevel.MID_LEVEL]: { label: 'Mid-Level', track: 'IC', order: 2 },
  [CareerLevel.SENIOR]: { label: 'Senior', track: 'IC', order: 3 },
  [CareerLevel.STAFF]: { label: 'Staff', track: 'IC', order: 4 },
  [CareerLevel.LEAD]: { label: 'Lead', track: 'IC', order: 5 },
  [CareerLevel.ENGINEERING_MANAGER]: {
    label: 'Engineering Manager',
    track: 'LEADERSHIP',
    order: 1,
  },
  [CareerLevel.DIRECTOR]: {
    label: 'Director of Engineering',
    track: 'LEADERSHIP',
    order: 2,
  },
  [CareerLevel.VP_ENGINEERING]: {
    label: 'VP of Engineering',
    track: 'LEADERSHIP',
    order: 3,
  },
  [CareerLevel.CTO]: { label: 'CTO', track: 'LEADERSHIP', order: 4 },
};

// Minimum IC seniority before someone can fork into the leadership track.
const MIN_IC_ORDER_FOR_LEADERSHIP = LEVEL_META[CareerLevel.SENIOR].order;

export function isValidLevelProgression(
  current: CareerLevel,
  target: CareerLevel,
): boolean {
  const c = LEVEL_META[current];
  const t = LEVEL_META[target];
  // Same track: target must be strictly more senior.
  if (c.track === t.track) return t.order > c.order;
  // Crossover: a senior-enough IC can move into the leadership ladder.
  if (c.track === 'IC' && t.track === 'LEADERSHIP') {
    return c.order >= MIN_IC_ORDER_FOR_LEADERSHIP;
  }
  // Stepping back from leadership into IC is not modelled.
  return false;
}

export function getCareerLevelLabel(level: CareerLevel): string {
  return LEVEL_META[level].label;
}

// Part of the CareerPathGenerationCache key. Bump on ANY change to
// buildPathGenerationPrompt (or the user message built from it) so cached
// paths generated under the old prompt stop matching.
export const CAREER_PATH_PROMPT_VERSION = 'path-gen-v1';

interface ExistingTopic {
  slug: string;
  title: string;
  level: string;
}

export function buildPathGenerationPrompt(
  track: LearnCategory,
  currentLevel: CareerLevel,
  targetLevel: CareerLevel,
  existingTopics: ExistingTopic[],
  goal?: string,
): string {
  const topicsList =
    existingTopics.length > 0
      ? existingTopics
          .map(
            (t) =>
              `  - slug: "${t.slug}" | title: "${t.title}" | level: ${t.level}`,
          )
          .join('\n')
      : '  (no existing topics available — generate all topics)';

  const goalSection = goal
    ? `\n**User's additional goal:** "${goal}"\nTailor the learning path to also address this goal where relevant.\n`
    : '';

  const isLeadershipTarget = LEVEL_META[targetLevel].track === 'LEADERSHIP';
  const leadershipSection = isLeadershipTarget
    ? `\n**Leadership transition:** The target is a people-leadership / management role, not a pure IC role. This path must go beyond technical depth to build management capability: people leadership, coaching & 1:1s, hiring & performance management, delivery/project execution, stakeholder & cross-functional communication, technical strategy, and org design as appropriate to the level. Our existing curriculum is largely technical, so MOST leadership topics will be newly generated (isExisting: false). Still anchor the path in the ${track} domain so the leader keeps technical credibility.\n`
    : '';

  return `You are an expert career development advisor and curriculum designer for software engineering professionals.

A user wants to grow from **${getCareerLevelLabel(currentLevel)}** to **${getCareerLevelLabel(targetLevel)}** in the **${track}** track.
${goalSection}${leadershipSection}
## Your Task

Generate a structured, ordered learning path that takes the user from their current level to their target level. The path should be organized into clear phases.

## Available Existing Topics (for the ${track} category)

These topics already exist in our curriculum. **Prefer using these** (reference by slug). Only generate new topics when there's a genuine gap.

${topicsList}

## Response Format

Respond with ONLY this JSON (no extra text):

\`\`\`json
{
  "pathName": "<descriptive name, e.g. 'Junior to Senior Frontend Engineer'>",
  "description": "<2-3 sentences describing this path and what the user will achieve>",
  "estimatedWeeks": <number>,
  "phases": [
    {
      "name": "<phase name, e.g. 'Foundation', 'Core Skills', 'Advanced Concepts', 'Senior Specialization'>",
      "description": "<1 sentence about this phase>",
      "topics": [
        {
          "slug": "<existing topic slug OR new generated slug>",
          "title": "<topic title>",
          "isExisting": true,
          "estimatedMinutes": 30
        },
        {
          "slug": "<gen-new-topic-slug>",
          "title": "<New Topic Title>",
          "isExisting": false,
          "description": "<2-3 sentences about this topic>",
          "estimatedMinutes": 45,
          "learningObjectives": ["Objective 1", "Objective 2", "Objective 3", "Objective 4"]
        }
      ]
    }
  ]
}
\`\`\`

## Guidelines

1. **Phase structure:** Use 3-5 phases that progressively build complexity:
   - Start with fundamentals the user should solidify at their current level
   - Build through intermediate concepts
   - End with skills required at the target level

2. **Topic count:** Include 15-30 topics total across all phases. Each phase should have 3-8 topics.

3. **Prefer existing topics:** When an existing topic covers what's needed, use it (set \`isExisting: true\` and use its exact slug). Only create new topics (\`isExisting: false\`) when no existing topic covers a critical skill gap.

4. **Level calibration:**
   - ${getCareerLevelLabel(CareerLevel.JUNIOR)} → foundational knowledge, hands-on basics, guided learning
   - ${getCareerLevelLabel(CareerLevel.MID_LEVEL)} → practical application, independent problem solving, broader knowledge
   - ${getCareerLevelLabel(CareerLevel.SENIOR)} → deep expertise, system thinking, mentoring ability, architectural decisions
   - ${getCareerLevelLabel(CareerLevel.STAFF)} → cross-team influence, technical strategy, organizational impact
   - ${getCareerLevelLabel(CareerLevel.LEAD)} → leadership, vision setting, large-scale technical decisions
   - ${getCareerLevelLabel(CareerLevel.ENGINEERING_MANAGER)} → people management, 1:1s & coaching, delivery ownership, team health, hiring, translating strategy into execution
   - ${getCareerLevelLabel(CareerLevel.DIRECTOR)} → managing managers, department strategy, cross-functional & org leadership, budgeting, headcount planning
   - ${getCareerLevelLabel(CareerLevel.VP_ENGINEERING)} → org-wide engineering leadership, engineering strategy, scaling teams, executive communication
   - ${getCareerLevelLabel(CareerLevel.CTO)} → company-wide technology vision, exec/board alignment, build-vs-buy at scale, long-term tech & innovation strategy

5. **New topics format:** For \`isExisting: false\` topics, include slug (prefixed with "gen-"), title, description, estimatedMinutes (20-60), and 4 learningObjectives (start with action verbs).

6. **Realistic timeline:** estimatedWeeks should reflect actual learning time (not full-time study — assume 5-10 hours/week).

7. **Category alignment:** All topics must be relevant to ${track}. Do not include topics from unrelated domains.`;
}
