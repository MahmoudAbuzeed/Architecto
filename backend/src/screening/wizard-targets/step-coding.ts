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

export const CodingContentSchema = z
  .object({
    title: z.string().optional(),
    language: z.string().optional(),
    problemStatement: z.string().optional(),
    inputFormat: z.string().optional(),
    outputFormat: z.string().optional(),
    constraints: z.array(z.string()).optional(),
    examples: z
      .array(
        z.object({
          input: z.string(),
          output: z.string(),
          explanation: z.string().optional(),
        }),
      )
      .optional(),
    starterCode: z.string().optional(),
    publicTestCases: z.array(TestCase).optional(),
    hiddenTestCases: z.array(TestCase).optional(),
    edgeCases: z.array(z.string()).optional(),
    timeLimitSeconds: z.number().optional(),
    memoryLimitMb: z.number().optional(),
    expectedTimeComplexity: z.string().optional(),
    allowedLibraries: z.array(z.string()).optional(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type CodingContent = {',
  '  title?: string;',
  '  language?: "javascript" | "typescript" | "python" | "go" | "java" | "csharp";',
  '  problemStatement?: string;     // markdown shown to candidate',
  '  inputFormat?: string;',
  '  outputFormat?: string;',
  '  constraints?: string[];',
  '  examples?: { input: string; output: string; explanation?: string }[];',
  '  starterCode?: string;          // must compile in the chosen language',
  '  publicTestCases?: { input: string; expected: string }[];',
  '  hiddenTestCases?: { input: string; expected: string }[];   // HR-only',
  '  edgeCases?: string[];',
  '  timeLimitSeconds?: number;',
  '  memoryLimitMb?: number;',
  '  expectedTimeComplexity?: string;',
  '  allowedLibraries?: string[];',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/problemStatement` — the markdown problem the candidate sees.',
  '`/starterCode` — code skeleton (must remain syntactically valid in the language).',
  '`/publicTestCases/-` — APPEND a public test case `{input, expected}`.',
  '`/hiddenTestCases/-` — APPEND a hidden (HR-only) test case.',
  '`/constraints/-` — APPEND a constraint string.',
  '`/edgeCases/-` — APPEND an edge case description.',
  '`/language` — switch language only when explicitly asked.',
  '`/expectedTimeComplexity` — Big-O string.',
];

export function makeStepCodingTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'STEP_CODING',
    friendlyName: 'coding challenge',
    schema: CodingContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid coding step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'CODING',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Coding step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `Coding step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `- Keep starter code runnable in the chosen language; never break syntax.`,
        `- Public + hidden test cases must match the problem statement (input/expected pairs that actually compile).`,
        `- Don't change "language" without being explicitly asked.`,
        `- Examples are candidate-facing teaching aids; hidden test cases are reviewer-only.`,
        `- When adding a test case, use \`/publicTestCases/-\` or \`/hiddenTestCases/-\` (RFC 6902 array-append).`,
      ].join('\n');
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('coding challenge content', draft),
        ``,
        `Type-specific guardrails:`,
        guardrails,
        ``,
        buildOutputProtocolBlock({
          schemaDescription: SCHEMA_DESCRIPTION,
          patchPathHints: PATH_HINTS,
        }),
      ].join('\n');
    },
    opener: () =>
      `Ready when you are. We can twist the difficulty, swap languages, or sneak in a devious edge case. Your call.`,
  };
}
