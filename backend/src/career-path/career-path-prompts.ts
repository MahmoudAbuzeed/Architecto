import { CareerLevel, LearnCategory } from '@prisma/client';

const LEVEL_LABELS: Record<CareerLevel, string> = {
  [CareerLevel.JUNIOR]: 'Junior',
  [CareerLevel.MID_LEVEL]: 'Mid-Level',
  [CareerLevel.SENIOR]: 'Senior',
  [CareerLevel.STAFF]: 'Staff',
  [CareerLevel.LEAD]: 'Lead',
};

const LEVEL_ORDER: Record<CareerLevel, number> = {
  [CareerLevel.JUNIOR]: 1,
  [CareerLevel.MID_LEVEL]: 2,
  [CareerLevel.SENIOR]: 3,
  [CareerLevel.STAFF]: 4,
  [CareerLevel.LEAD]: 5,
};

export function isValidLevelProgression(
  current: CareerLevel,
  target: CareerLevel,
): boolean {
  return LEVEL_ORDER[target] > LEVEL_ORDER[current];
}

export function getCareerLevelLabel(level: CareerLevel): string {
  return LEVEL_LABELS[level];
}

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

  return `You are an expert career development advisor and curriculum designer for software engineering professionals.

A user wants to grow from **${LEVEL_LABELS[currentLevel]}** to **${LEVEL_LABELS[targetLevel]}** in the **${track}** track.
${goalSection}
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
   - ${LEVEL_LABELS[CareerLevel.JUNIOR]} → foundational knowledge, hands-on basics, guided learning
   - ${LEVEL_LABELS[CareerLevel.MID_LEVEL]} → practical application, independent problem solving, broader knowledge
   - ${LEVEL_LABELS[CareerLevel.SENIOR]} → deep expertise, system thinking, mentoring ability, architectural decisions
   - ${LEVEL_LABELS[CareerLevel.STAFF]} → cross-team influence, technical strategy, organizational impact
   - ${LEVEL_LABELS[CareerLevel.LEAD]} → leadership, vision setting, large-scale technical decisions

5. **New topics format:** For \`isExisting: false\` topics, include slug (prefixed with "gen-"), title, description, estimatedMinutes (20-60), and 4 learningObjectives (start with action verbs).

6. **Realistic timeline:** estimatedWeeks should reflect actual learning time (not full-time study — assume 5-10 hours/week).

7. **Category alignment:** All topics must be relevant to ${track}. Do not include topics from unrelated domains.`;
}
