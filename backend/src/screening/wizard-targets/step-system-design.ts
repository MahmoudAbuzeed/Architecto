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

export const SystemDesignContentSchema = z
  .object({
    title: z.string().optional(),
    scenario: z.string().optional(),
    scaleHints: z.array(z.string()).optional(),
    functionalRequirements: z.array(z.string()).optional(),
    nonFunctionalRequirements: z.array(z.string()).optional(),
    mustCover: z.array(z.string()).optional(),
    outOfScope: z.array(z.string()).optional(),
    evaluationDimensions: z.array(z.string()).optional(),
    referenceArchitectureNotes: z.string().optional(),
    expectedDurationMinutes: z.number().optional(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type SystemDesignContent = {',
  '  title?: string;',
  '  scenario?: string;                       // candidate-facing problem',
  '  scaleHints?: string[];                   // concrete numbers (DAU, RPS, regions)',
  '  functionalRequirements?: string[];',
  '  nonFunctionalRequirements?: string[];',
  '  mustCover?: string[];                    // observable in a diagram',
  '  outOfScope?: string[];',
  '  evaluationDimensions?: string[];',
  '  referenceArchitectureNotes?: string;     // HR-only — never expose to candidate',
  '  expectedDurationMinutes?: number;',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/scenario` — the markdown scenario shown to the candidate.',
  '`/scaleHints/-` — APPEND a concrete scale hint (with numbers).',
  '`/functionalRequirements/-` — APPEND a functional requirement.',
  '`/nonFunctionalRequirements/-` — APPEND a non-functional requirement.',
  '`/mustCover/-` — APPEND an item the candidate must cover.',
  '`/outOfScope/-` — APPEND an out-of-scope item.',
  '`/evaluationDimensions/-` — APPEND an eval dimension.',
  '`/referenceArchitectureNotes` — REPLACE the HR-only reference notes (never visible to candidate).',
];

export function makeStepSystemDesignTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'STEP_SYSTEM_DESIGN',
    friendlyName: 'system design',
    schema: SystemDesignContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid system-design step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'SYSTEM_DESIGN',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('System-design step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `System-design step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `- mustCover items should be observable in a diagram (no vague platitudes).`,
        `- scaleHints should be concrete: numbers, regions, traffic shape.`,
        `- referenceArchitectureNotes is HR-only; NEVER mention it inside the candidate-facing scenario.`,
        `- Avoid repeating items between functional and non-functional lists.`,
      ].join('\n');
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('system-design content', draft),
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
      `A design step, splendid. Want to push the scale, narrow the scope, or sharpen the constraints?`,
  };
}
