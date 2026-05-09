import { z } from 'zod';
import { NotFoundException } from '@nestjs/common';
import type { WizardTargetConfig } from './types';
import {
  WIZARD_PERSONA_BLOCK,
  buildOutputProtocolBlock,
  buildDraftBlock,
  truncateDraftJson,
} from './persona';
import type { PrismaService } from '../../prisma/prisma.service';

const TestCase = z.object({ input: z.string(), expected: z.string() });

export const RefactoringContentSchema = z
  .object({
    title: z.string().optional(),
    language: z.string().optional(),
    scenario: z.string().optional(),
    startingCode: z.string().optional(),
    smells: z.array(z.string()).optional(),
    refactorGoals: z.array(z.string()).optional(),
    behaviorMustPreserve: z.array(z.string()).optional(),
    constraints: z.array(z.string()).optional(),
    publicTestCases: z.array(TestCase).optional(),
    hiddenTestCases: z.array(TestCase).optional(),
    timeLimitSeconds: z.number().optional(),
    memoryLimitMb: z.number().optional(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type RefactoringContent = {',
  '  title?: string;',
  '  language?: "javascript"|"typescript"|"python"|"go"|"java"|"csharp";',
  '  scenario?: string;',
  '  startingCode?: string;            // smelly-but-working code; passes tests as-is',
  '  smells?: string[];                // concrete code smells embedded',
  '  refactorGoals?: string[];',
  '  behaviorMustPreserve?: string[];  // observable behaviors that must NOT change',
  '  constraints?: string[];',
  '  publicTestCases?: { input, expected }[];',
  '  hiddenTestCases?: { input, expected }[];   // HR-only',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/scenario` — REPLACE the scenario text.',
  '`/startingCode` — REPLACE the smelly code (must still compile + pass tests as-is).',
  '`/smells/-` — APPEND a code smell description.',
  '`/refactorGoals/-` — APPEND a refactor goal.',
  '`/behaviorMustPreserve/-` — APPEND a behavior the candidate must keep.',
  '`/publicTestCases/-` / `/hiddenTestCases/-` — APPEND test cases.',
];

export function makeStepRefactoringTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'STEP_REFACTORING',
    friendlyName: 'refactoring task',
    schema: RefactoringContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid refactoring step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'REFACTORING',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Refactoring step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `Refactoring step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `Starting code must remain executable and pass all listed test cases as-is.`,
        `Smells, refactorGoals, and behaviorMustPreserve should match the code we ship.`,
        `Tests must verify behaviorMustPreserve, not the smells themselves.`,
        `Don't change language without being explicitly asked.`,
      ];
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('refactoring content', draft),
        ``,
        `Type-specific guardrails:`,
        ...guardrails.map((g) => `- ${g}`),
        ``,
        buildOutputProtocolBlock({
          schemaDescription: SCHEMA_DESCRIPTION,
          patchPathHints: PATH_HINTS,
        }),
      ].join('\n');
    },
    opener: () =>
      `At the ready. Smells to deepen, goals to sharpen, or tests to strengthen?`,
  };
}
