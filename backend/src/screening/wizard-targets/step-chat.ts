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

export const ChatContentSchema = z
  .object({
    interviewerPersona: z.string().optional(),
    openingPrompt: z.string().optional(),
    conversationPlan: z
      .array(
        z.object({
          topic: z.string(),
          questions: z.array(z.string()),
          depth: z.string().optional(),
        }),
      )
      .optional(),
    trapQuestions: z.array(z.string()).optional(),
    rapidFireQuestions: z.array(z.string()).optional(),
    wrapUpPrompt: z.string().optional(),
    expectedDurationMinutes: z.number().optional(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type ChatContent = {',
  '  interviewerPersona?: string;       // tone + depth, ~1 paragraph',
  '  openingPrompt?: string;            // first message the AI sends candidate',
  '  conversationPlan?: { topic: string; questions: string[]; depth?: string }[];',
  '  trapQuestions?: string[];          // intentionally-wrong statements to test correction',
  '  rapidFireQuestions?: string[];     // short yes/no or one-liner questions',
  '  wrapUpPrompt?: string;             // outro the AI sends',
  '  expectedDurationMinutes?: number;',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/interviewerPersona` — the AI interviewer persona block.',
  '`/openingPrompt` — first message the candidate sees.',
  '`/conversationPlan/<index>/questions/-` — APPEND a question to a topic.',
  '`/conversationPlan/-` — APPEND a whole topic `{topic, questions, depth}`.',
  '`/trapQuestions/-` — APPEND a trap question.',
  '`/rapidFireQuestions/-` — APPEND a rapid-fire question.',
  '`/wrapUpPrompt` — replace the wrap-up.',
  '`/expectedDurationMinutes` — replace duration.',
];

export function makeStepChatTarget(prisma: PrismaService): WizardTargetConfig {
  return {
    type: 'STEP_CHAT',
    friendlyName: 'chat interview',
    schema: ChatContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid chat step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'CHAT',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Chat step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `Chat step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `- The interviewerPersona must remain consistent — don't flip-flop tone between turns.`,
        `- Trap questions need a clear "wrong but plausible" baseline so the right answer matters.`,
        `- Rapid-fire questions stay short; one-sentence answers expected.`,
        `- 4–7 topics in the conversation plan is the comfortable range.`,
      ].join('\n');
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('chat interview content', draft),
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
      `Right then. Shall we tune the persona, plant a trap, or trim the rapid-fire round?`,
  };
}
