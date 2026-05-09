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

export const DocumentReviewContentSchema = z
  .object({
    documentTitle: z.string().optional(),
    documentType: z.string().optional(),
    documentMarkdown: z.string().optional(),
    reviewPrompt: z.string().optional(),
    expectedFindings: z
      .array(
        z.object({
          id: z.string(),
          category: z.string(),
          summary: z.string(),
          severity: z.string(),
        }),
      )
      .optional(),
    submissionFormat: z.string().optional(),
  })
  .passthrough();

const SCHEMA_DESCRIPTION = [
  '```ts',
  'type DocumentReviewContent = {',
  '  documentTitle?: string;',
  '  documentType?: "design-doc"|"pull-request"|"rfc"|"runbook"|"incident-postmortem"|"other";',
  '  documentMarkdown?: string;          // candidate-facing artefact (250-600 words, contains 3-6 issues)',
  '  reviewPrompt?: string;              // instructions to the candidate',
  '  expectedFindings?: { id, category, summary, severity }[];   // HR-only',
  '  submissionFormat?: "structured-review" | "free-text-review";',
  '};',
  '```',
].join('\n');

const PATH_HINTS = [
  '`/documentMarkdown` — REPLACE the document content (keep length ~250-600 words).',
  '`/reviewPrompt` — REPLACE the candidate-facing instructions.',
  '`/expectedFindings/-` — APPEND a finding `{id, category, summary, severity}`. HR-only.',
  '`/expectedFindings/<index>` — REPLACE a finding.',
  '`/documentType` — switch document type (rare).',
];

export function makeStepDocumentReviewTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return {
    type: 'STEP_DOCUMENT_REVIEW',
    friendlyName: 'document review',
    schema: DocumentReviewContentSchema,
    loadContext: async ({ teamId, targetId }) => {
      const [blueprintId, stepId] = targetId.split(':');
      if (!blueprintId || !stepId)
        throw new NotFoundException('Invalid document-review step target id');
      const step = await prisma.blueprintStep.findFirst({
        where: {
          id: stepId,
          type: 'DOCUMENT_REVIEW',
          blueprint: { id: blueprintId, teamId },
        },
        include: {
          blueprint: { select: { industry: true, role: true, level: true } },
        },
      });
      if (!step) throw new NotFoundException('Document-review step not found');
      const bp = step.blueprint;
      return {
        contextSummary: `Document-review step "${step.name}" for ${bp.role} (${bp.level}) in ${bp.industry}.`,
      };
    },
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      const guardrails = [
        `expectedFindings is HR-only — NEVER mirror it inside documentMarkdown or reviewPrompt.`,
        `Document must remain internally consistent if you change one section.`,
        `Embed real, defensible issues — no contrived "gotchas" without merit.`,
        `Aim for 3–6 expectedFindings; each must be actually present in documentMarkdown.`,
      ];
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Role context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock('document-review content', draft),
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
      `At your service. Adjust the document, the prompt, or the findings the candidate should catch?`,
  };
}
