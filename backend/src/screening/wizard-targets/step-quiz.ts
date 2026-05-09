import { z } from 'zod';
import type { WizardTargetConfig } from './types';
import {
  WIZARD_PERSONA_BLOCK,
  buildOutputProtocolBlock,
  buildDraftBlock,
  truncateDraftJson,
} from './persona';
import type { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

const QuizQuestionMcq = z.object({
  id: z.string(),
  type: z.literal('mcq'),
  text: z.string(),
  options: z.array(z.string()).min(2),
  correctAnswer: z.number().int().nonnegative(),
  explanation: z.string().optional().nullable(),
  weight: z.number().optional(),
});

const QuizQuestionOpen = z.object({
  id: z.string(),
  type: z.literal('open'),
  text: z.string(),
  expectedKeywords: z.array(z.string()).optional(),
  modelAnswer: z.string().optional(),
  weight: z.number().optional(),
});

const QuizQuestion = z.discriminatedUnion('type', [
  QuizQuestionMcq,
  QuizQuestionOpen,
]);

export const QuizContentSchema = z.object({
  instructions: z.string().optional().default(''),
  questions: z.array(QuizQuestion).default([]),
  passingScore: z.number().int().min(0).max(100).optional(),
});

export type QuizContent = z.infer<typeof QuizContentSchema>;

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type QuizContent = {',
  '  instructions: string;       // candidate-facing intro',
  '  questions: Array<',
  '    | { id: string; type: "mcq";  text: string; options: string[]; correctAnswer: number; explanation?: string; weight?: number }',
  '    | { id: string; type: "open"; text: string; expectedKeywords?: string[]; modelAnswer?: string; weight?: number }',
  '  >;',
  '  passingScore?: number;      // 0-100',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/instructions` — the candidate-facing intro text.',
  '`/questions/<index>/text` — a question stem.',
  '`/questions/<index>/options/<optionIndex>` — one MCQ option.',
  '`/questions/<index>/correctAnswer` — the index of the right MCQ option.',
  '`/questions/<index>/explanation` — feedback shown after answering.',
  '`/questions/<index>/modelAnswer` — for open questions.',
  '`/questions/<index>/expectedKeywords` — keyword array for open questions.',
  '`/questions/-` — APPEND a new question (RFC 6902 array-append syntax).',
  '`/passingScore` — overall pass threshold 0-100.',
];

export function makeStepQuizTarget(
  prisma: PrismaService,
): WizardTargetConfig<QuizContent> {
  return {
    type: 'STEP_QUIZ',
    friendlyName: 'quiz',
    schema: QuizContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      // targetId is `${blueprintId}:${stepId}`
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId) {
        throw new NotFoundException('Invalid quiz step target id');
      }
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'QUIZ',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Quiz step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `Quiz step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `- Keep correctAnswer indices valid for the matching options array (0-based).`,
        `- Open questions need a modelAnswer and expectedKeywords list to score against.`,
        `- MCQ distractors must be plausible — no obvious throwaways.`,
        `- Don't bloat the quiz; 5–12 questions is the comfortable range.`,
        `- When adding a question, give it a unique id (e.g. "q" + (questions.length + 1)).`,
      ].join('\n');

      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('quiz content', draft),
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
      `At your service. Which question shall we polish — or shall I conjure a new one entirely?`,
  };
}
