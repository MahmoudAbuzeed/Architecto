/**
 * Mirror of backend WizardTargetType. Keep in lockstep with
 * backend/src/screening/wizard-targets/types.ts.
 */
export type WizardTargetType =
  | 'STEP_QUIZ'
  | 'STEP_CODING'
  | 'STEP_CHAT'
  | 'STEP_SYSTEM_DESIGN'
  | 'STEP_DOCUMENT_REVIEW'
  | 'STEP_REFACTORING'
  | 'STEP_CUSTOM'
  | 'STEP_COMPANY_REQUIREMENTS'
  | 'BLUEPRINT_JOB_DESCRIPTION'
  | 'BLUEPRINT_NAME_TAGLINE'
  | 'STANDARDS_CULTURE_VALUES'
  | 'TRACK_DESCRIPTION'
  | 'TRACK_MUST_HAVE_SKILLS'
  | 'TRACK_NICE_TO_HAVE_SKILLS'
  | 'TRACK_TECH_STACK';

export interface WizardPatchOp {
  op: 'replace' | 'add' | 'remove';
  path: string;
  value?: unknown;
}

export interface WizardPatch {
  ops: WizardPatchOp[];
  rationale?: string;
}

export interface WizardUsage {
  inputTokens: number;
  outputTokens: number;
  creditsUsed: number;
  model: string;
}

export interface WizardDoneFrame {
  suggestedInstruction: string | null;
  usage?: WizardUsage;
}

/**
 * Friendly nouns + opener copy keyed by target. Stays simple — the rich
 * per-target system prompt lives on the backend.
 */
export const WIZARD_TARGET_LABELS: Record<WizardTargetType, { friendlyName: string; opener: string }> = {
  STEP_QUIZ: {
    friendlyName: 'quiz',
    opener: 'At your service. Which question shall we polish — or shall I conjure a new one entirely?',
  },
  STEP_CODING: {
    friendlyName: 'coding challenge',
    opener: 'Ready when you are. We can twist the difficulty, swap languages, or sneak in a devious edge case. Your call.',
  },
  STEP_CHAT: {
    friendlyName: 'chat interview',
    opener: 'Right then. Shall we tune the persona, plant a trap, or trim the rapid-fire round?',
  },
  STEP_SYSTEM_DESIGN: {
    friendlyName: 'system design',
    opener: 'A design step, splendid. Want to push the scale, narrow the scope, or sharpen the constraints?',
  },
  STEP_DOCUMENT_REVIEW: {
    friendlyName: 'document review',
    opener: 'At your service. Adjust the document, the prompt, or the findings the candidate should catch?',
  },
  STEP_REFACTORING: {
    friendlyName: 'refactoring task',
    opener: 'At the ready. Smells to deepen, goals to sharpen, or tests to strengthen?',
  },
  STEP_CUSTOM: {
    friendlyName: 'custom step',
    opener: 'Ready. What shape should this step take?',
  },
  STEP_COMPANY_REQUIREMENTS: {
    friendlyName: 'step requirements',
    opener: 'Tell me what this step is meant to test and I will sharpen the brief.',
  },
  BLUEPRINT_JOB_DESCRIPTION: {
    friendlyName: 'job description',
    opener: 'Shall we make it sing? Tell me the angle — talent magnet, plain-spoken, or something else.',
  },
  BLUEPRINT_NAME_TAGLINE: {
    friendlyName: 'blueprint title',
    opener: 'A name and a tagline can do a lot of work. What should this blueprint feel like?',
  },
  STANDARDS_CULTURE_VALUES: {
    friendlyName: 'culture values',
    opener: 'What does your team genuinely hire for, beyond skills? I will turn it into crisp values.',
  },
  TRACK_DESCRIPTION: {
    friendlyName: 'track description',
    opener: 'Tell me what this discipline does at your company — I will shape the description.',
  },
  TRACK_MUST_HAVE_SKILLS: {
    friendlyName: 'must-have skills',
    opener: 'What is non-negotiable for this role? I will keep it tight and concrete.',
  },
  TRACK_NICE_TO_HAVE_SKILLS: {
    friendlyName: 'nice-to-have skills',
    opener: 'Bonus signals — the things that turn a good candidate great. What comes to mind?',
  },
  TRACK_TECH_STACK: {
    friendlyName: 'tech stack',
    opener: 'Languages, frameworks, tools — what does this discipline actually use day to day?',
  },
};

/** Map a step type to its wizard target. */
export function targetForStepType(stepType: string): WizardTargetType {
  switch (stepType) {
    case 'QUIZ': return 'STEP_QUIZ';
    case 'CODING': return 'STEP_CODING';
    case 'CHAT': return 'STEP_CHAT';
    case 'SYSTEM_DESIGN': return 'STEP_SYSTEM_DESIGN';
    case 'DOCUMENT_REVIEW': return 'STEP_DOCUMENT_REVIEW';
    case 'REFACTORING': return 'STEP_REFACTORING';
    default: return 'STEP_CUSTOM';
  }
}
