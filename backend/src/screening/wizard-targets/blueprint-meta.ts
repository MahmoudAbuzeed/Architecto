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

// ─── Blueprint name + tagline ─────────────────────────────────────────

export const BlueprintNameTaglineSchema = z
  .object({
    title: z.string(),
    role: z.string().optional(),
    level: z.string().optional(),
  })
  .passthrough();

const NAME_SCHEMA_DESC = [
  '```ts',
  'type Value = { title: string; role?: string; level?: string };',
  '```',
].join('\n');

const NAME_PATH_HINTS = [
  '`/title` — REPLACE the blueprint title.',
  '`/role` — REPLACE the role label.',
  '`/level` — REPLACE the level (junior|mid|senior|staff|lead).',
];

export function makeBlueprintNameTaglineTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'BLUEPRINT_NAME_TAGLINE',
    friendlyName: 'blueprint title',
    schema: BlueprintNameTaglineSchema,
    loadContext: async ({ teamId, targetId }) => {
      const blueprint = await prisma.interviewBlueprint.findFirst({
        where: { id: targetId, teamId },
        select: { industry: true, role: true, level: true },
      });
      if (!blueprint) throw new NotFoundException('Blueprint not found');
      return {
        contextSummary: `Blueprint title for a ${blueprint.role} (${blueprint.level}) role in ${blueprint.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `Title should be short and memorable (3–7 words). Avoid generic phrases like "Engineering Interview".`,
        `Don't change role/level unless explicitly asked.`,
      ];
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('blueprint title', draft),
        ``,
        `Type-specific guardrails:`,
        ...guardrails.map((g) => `- ${g}`),
        ``,
        buildOutputProtocolBlock({
          schemaDescription: NAME_SCHEMA_DESC,
          patchPathHints: NAME_PATH_HINTS,
        }),
      ].join('\n');
    },
    opener: () =>
      `A name and a tagline can do a lot of work. What should this blueprint feel like?`,
  };
}

// ─── Step "company requirements" prose ────────────────────────────────

export const StepCompanyRequirementsSchema = z
  .object({
    companyRequirements: z.string(),
  })
  .passthrough();

const REQS_SCHEMA_DESC = [
  '```ts',
  'type Value = { companyRequirements: string };',
  '```',
].join('\n');

const REQS_PATH_HINTS = [
  '`/companyRequirements` — REPLACE the prose brief that drives downstream generation.',
];

export function makeStepCompanyRequirementsTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'STEP_COMPANY_REQUIREMENTS',
    friendlyName: 'step requirements',
    schema: StepCompanyRequirementsSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: { id: stepId, blueprint: { id: blueprintId, teamId } },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `${step.type} step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `This is the brief that downstream AI generators consume. Be concrete: what to test, why, and any constraints.`,
        `Aim for 50–250 words. Bullet lists are fine.`,
        `Don't write the candidate-facing prompt here — this is internal scaffolding.`,
      ];
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('step requirements brief', draft),
        ``,
        `Type-specific guardrails:`,
        ...guardrails.map((g) => `- ${g}`),
        ``,
        buildOutputProtocolBlock({
          schemaDescription: REQS_SCHEMA_DESC,
          patchPathHints: REQS_PATH_HINTS,
        }),
      ].join('\n');
    },
    opener: () =>
      `Tell me what this step is meant to test and I will sharpen the brief.`,
  };
}
