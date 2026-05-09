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

export const CustomContentSchema = z
  .object({
    instructions: z.string().optional(),
    deliverableFormat: z.string().optional(),
    prompts: z.array(z.string()).optional(),
    rubricVisibleToCandidate: z.string().optional(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type CustomContent = {',
  '  instructions?: string;             // exact text shown to candidate',
  '  deliverableFormat?: string;        // e.g. "markdown reflection", "video link", "structured fields"',
  '  prompts?: string[];                // questions / sub-prompts the candidate addresses',
  '  rubricVisibleToCandidate?: string; // optional candidate-facing rubric',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/instructions` — REPLACE the candidate-facing instructions.',
  '`/deliverableFormat` — REPLACE the format requirement.',
  '`/prompts/-` — APPEND a sub-prompt.',
  '`/prompts/<index>` — REPLACE a sub-prompt.',
  '`/rubricVisibleToCandidate` — REPLACE the optional rubric.',
];

export function makeStepCustomTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'STEP_CUSTOM',
    friendlyName: 'custom step',
    schema: CustomContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid custom step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'CUSTOM',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Custom step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `Custom step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `Whatever shape exists today, keep its keys; add new ones only when explicitly asked.`,
        `Instructions stay actionable — candidate should know exactly what to submit.`,
      ];
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('custom step content', draft),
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
    opener: () => `Ready. What shape should this step take?`,
  };
}
