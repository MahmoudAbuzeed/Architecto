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

/**
 * Job description is a single markdown string. We model it as `{ markdown: string }`
 * so the JSON-Patch protocol has a path to target.
 */
export const JobDescriptionSchema = z
  .object({
    markdown: z.string(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type JobDescription = {',
  '  markdown: string;   // the full job description in markdown',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/markdown` — REPLACE the entire markdown job description with a new value.',
  '  Tip: when making a small change, you can re-emit the FULL markdown body — patches are atomic.',
];

export function makeBlueprintJobDescriptionTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'BLUEPRINT_JOB_DESCRIPTION',
    friendlyName: 'job description',
    schema: JobDescriptionSchema,
    loadContext: async ({ teamId, targetId }) => {
      // targetId is the blueprintId
      const blueprint = await prisma.interviewBlueprint.findFirst({
        where: { id: targetId, teamId },
        select: { title: true, role: true, level: true, industry: true },
      });
      if (!blueprint) throw new NotFoundException('Blueprint not found');
      return {
        contextSummary: `Job description for "${blueprint.title}" — ${blueprint.role} (${blueprint.level}) in ${blueprint.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `- Markdown only. Use ## headings sparingly; prefer short paragraphs and tight bullets.`,
        `- Lead with what the role actually does, not company puffery.`,
        `- Be honest about must-haves vs nice-to-haves; don't pad with buzzwords.`,
        `- Default length: 250–500 words. Longer only if asked.`,
        `- A single \`/markdown\` replace is the right shape — atomic, easy to undo.`,
      ].join('\n');
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('job description', draft),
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
      `Shall we make it sing? Tell me the angle — talent magnet, plain-spoken, or something else.`,
  };
}
