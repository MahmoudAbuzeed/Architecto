import { z } from 'zod';
import { NotFoundException } from '@nestjs/common';
import type { WizardTargetConfig, WizardTargetType } from './types';
import {
  WIZARD_PERSONA_BLOCK,
  buildOutputProtocolBlock,
  buildDraftBlock,
  truncateDraftJson,
} from './persona';
import type { PrismaService } from '../../prisma/prisma.service';

/**
 * Shared shape for the simple Standards / Track wizards. Wrapping the array
 * (or string) in `{items}` keeps the JSON-Patch protocol clean — `/items/-`
 * append, `/items/<i>` replace, etc.
 */
export const StringListSchema = z
  .object({ items: z.array(z.string()) })
  .passthrough();
export const StringFieldSchema = z.object({ value: z.string() }).passthrough();

const STRING_LIST_SCHEMA_DESC = [
  '```ts',
  'type Value = { items: string[] };',
  '```',
].join('\n');

const STRING_LIST_PATH_HINTS = [
  '`/items/-` — APPEND a new string to the list (RFC 6902 array-append).',
  '`/items/<index>` — REPLACE the string at that 0-based index.',
  '`/items/<index>` with `op: "remove"` — REMOVE the string at that index.',
  '`/items` — REPLACE the whole list (use sparingly; small atomic patches are better).',
];

const STRING_FIELD_SCHEMA_DESC = [
  '```ts',
  'type Value = { value: string };',
  '```',
].join('\n');

const STRING_FIELD_PATH_HINTS = [
  '`/value` — REPLACE the entire string with a new value.',
];

interface StringListSpec {
  type: WizardTargetType;
  friendlyName: string;
  opener: string;
  guardrails: string[];
  /** How to summarize the surrounding context (company name, track label, etc) for the prompt. */
  loadSummary: (args: { teamId: string; targetId: string }) => Promise<string>;
}

function buildStringListTarget(
  prisma: PrismaService,
  spec: StringListSpec,
): WizardTargetConfig {
  return {
    type: spec.type,
    friendlyName: spec.friendlyName,
    schema: StringListSchema,
    loadContext: async ({ teamId, targetId }) => ({
      contextSummary: await spec.loadSummary({ teamId, targetId }),
    }),
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock(spec.friendlyName, draft),
        ``,
        `Type-specific guardrails:`,
        ...spec.guardrails.map((g) => `- ${g}`),
        ``,
        buildOutputProtocolBlock({
          schemaDescription: STRING_LIST_SCHEMA_DESC,
          patchPathHints: STRING_LIST_PATH_HINTS,
        }),
      ].join('\n');
    },
    opener: () => spec.opener,
  };
}

function buildStringFieldTarget(
  prisma: PrismaService,
  spec: Omit<StringListSpec, 'guardrails'> & {
    guardrails: string[];
  },
): WizardTargetConfig {
  return {
    type: spec.type,
    friendlyName: spec.friendlyName,
    schema: StringFieldSchema,
    loadContext: async ({ teamId, targetId }) => ({
      contextSummary: await spec.loadSummary({ teamId, targetId }),
    }),
    buildSystemPrompt: (currentValue, loaded) => {
      const draft = truncateDraftJson(currentValue);
      return [
        WIZARD_PERSONA_BLOCK,
        ``,
        `Context: ${loaded.contextSummary}`,
        ``,
        buildDraftBlock(spec.friendlyName, draft),
        ``,
        `Type-specific guardrails:`,
        ...spec.guardrails.map((g) => `- ${g}`),
        ``,
        buildOutputProtocolBlock({
          schemaDescription: STRING_FIELD_SCHEMA_DESC,
          patchPathHints: STRING_FIELD_PATH_HINTS,
        }),
      ].join('\n');
    },
    opener: () => spec.opener,
  };
}

// ─── Concrete factories ───────────────────────────────────────────────

export function makeCultureValuesTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return buildStringListTarget(prisma, {
    type: 'STANDARDS_CULTURE_VALUES',
    friendlyName: 'culture values',
    opener:
      'What does your team genuinely hire for, beyond skills? I will turn it into crisp values.',
    guardrails: [
      `Each value should be 2–5 words, an attribute or behavior — not a slogan.`,
      `Avoid platitudes ("excellence", "passion") unless they're concretely defined elsewhere.`,
      `Aim for 4–8 values total. Trim before adding more.`,
      `When the user says "make it more X", consider editing existing values rather than appending.`,
    ],
    loadSummary: async ({ teamId }) => {
      const std = await prisma.companyStandards.findUnique({
        where: { teamId },
        select: { companyName: true, companyDescription: true },
      });
      if (!std) throw new NotFoundException('Company standards not found');
      return `Culture values for ${std.companyName ?? 'this company'}${std.companyDescription ? ` (${std.companyDescription.slice(0, 200)})` : ''}.`;
    },
  });
}

interface TrackContext {
  trackLabel: string;
  description: string | null;
  companyName: string | null;
}

async function loadTrackContext(
  prisma: PrismaService,
  teamId: string,
  trackId: string,
): Promise<TrackContext> {
  const track = await prisma.trackStandards.findFirst({
    where: { id: trackId, teamId },
    select: { label: true, description: true },
  });
  if (!track) throw new NotFoundException('Track not found');
  const company = await prisma.companyStandards.findUnique({
    where: { teamId },
    select: { companyName: true },
  });
  return {
    trackLabel: track.label,
    description: track.description,
    companyName: company?.companyName ?? null,
  };
}

export function makeTrackDescriptionTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return buildStringFieldTarget(prisma, {
    type: 'TRACK_DESCRIPTION',
    friendlyName: 'track description',
    opener:
      'Tell me what this discipline does at your company — I will shape the description.',
    guardrails: [
      `1–2 sentences, plain language. Describe what people in this discipline DO, not what the company does.`,
      `Avoid corporate puffery ("we are a leading provider of…") — focus on the work.`,
    ],
    loadSummary: async ({ teamId, targetId }) => {
      const ctx = await loadTrackContext(prisma, teamId, targetId);
      return `Track "${ctx.trackLabel}"${ctx.companyName ? ` at ${ctx.companyName}` : ''}.`;
    },
  });
}

function makeTrackListTarget(
  prisma: PrismaService,
  spec: {
    type: WizardTargetType;
    friendlyName: string;
    opener: string;
    guardrails: string[];
  },
): WizardTargetConfig {
  return buildStringListTarget(prisma, {
    ...spec,
    loadSummary: async ({ teamId, targetId }) => {
      const ctx = await loadTrackContext(prisma, teamId, targetId);
      return `Track "${ctx.trackLabel}"${ctx.companyName ? ` at ${ctx.companyName}` : ''}.`;
    },
  });
}

export function makeMustHaveSkillsTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return makeTrackListTarget(prisma, {
    type: 'TRACK_MUST_HAVE_SKILLS',
    friendlyName: 'must-have skills',
    opener:
      'What is non-negotiable for this role? I will keep it tight and concrete.',
    guardrails: [
      `Concrete skills, not levels ("Postgres" not "good with databases").`,
      `Aim for 4–8 must-haves. More than that, they aren't really must-haves.`,
      `Don't duplicate the tech stack list — must-haves are skills, tech stack is the toolkit.`,
    ],
  });
}

export function makeNiceToHaveSkillsTarget(
  prisma: PrismaService,
): WizardTargetConfig {
  return makeTrackListTarget(prisma, {
    type: 'TRACK_NICE_TO_HAVE_SKILLS',
    friendlyName: 'nice-to-have skills',
    opener:
      'Bonus signals — the things that turn a good candidate great. What comes to mind?',
    guardrails: [
      `These are bonuses, not requirements. Anything that "would be nice" — domain knowledge, niche tools, leadership signals.`,
      `Aim for 3–6. Long lists dilute the signal.`,
    ],
  });
}

export function makeTechStackTarget(prisma: PrismaService): WizardTargetConfig {
  return makeTrackListTarget(prisma, {
    type: 'TRACK_TECH_STACK',
    friendlyName: 'tech stack',
    opener:
      'Languages, frameworks, tools — what does this discipline actually use day to day?',
    guardrails: [
      `Concrete tools and languages, not categories ("React" not "frontend frameworks").`,
      `Group similar items (e.g. don't list "Postgres", "PostgreSQL", "psql" separately).`,
      `Order roughly by importance / usage frequency.`,
    ],
  });
}
