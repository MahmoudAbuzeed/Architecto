import type { ZodTypeAny } from 'zod';

/**
 * The set of editable surfaces the AI wizard can refine. One target = one
 * well-typed slice of the screening UI: a step's generatedContent, a
 * blueprint's job description, a track's must-have skills, etc.
 *
 * Keep in lockstep with frontend wizardTargets.ts.
 */
export type WizardTargetType =
  // Step content (per type)
  | 'STEP_QUIZ'
  | 'STEP_CODING'
  | 'STEP_CHAT'
  | 'STEP_SYSTEM_DESIGN'
  | 'STEP_DOCUMENT_REVIEW'
  | 'STEP_REFACTORING'
  | 'STEP_CUSTOM'
  // Step meta
  | 'STEP_COMPANY_REQUIREMENTS'
  // Blueprint
  | 'BLUEPRINT_JOB_DESCRIPTION'
  | 'BLUEPRINT_NAME_TAGLINE'
  // Standards
  | 'STANDARDS_CULTURE_VALUES'
  // Track
  | 'TRACK_DESCRIPTION'
  | 'TRACK_MUST_HAVE_SKILLS'
  | 'TRACK_NICE_TO_HAVE_SKILLS'
  | 'TRACK_TECH_STACK';

export interface WizardLoadContext {
  userId: string;
  teamId: string;
  /** Resource id — interpretation depends on target. */
  targetId: string;
}

export interface WizardLoadedContext {
  /** Friendly extra context the prompt builder can use (role, level, etc). */
  contextSummary: string;
}

export interface WizardTargetConfig<TValue = unknown> {
  /** Stable enum key. */
  type: WizardTargetType;
  /** Human-readable noun for the UI ("coding challenge", "culture values"). */
  friendlyName: string;
  /** Zod schema for the WHOLE current value (the editor's draft). Used to validate post-patch state. */
  schema: ZodTypeAny;
  /** Authorize the request and load any extra context (role, level, etc) used to shape the prompt. */
  loadContext: (ctx: WizardLoadContext) => Promise<WizardLoadedContext>;
  /** Build the system prompt. Receives the client-side draft (what the user is editing now). */
  buildSystemPrompt: (
    currentValue: TValue,
    loaded: WizardLoadedContext,
  ) => string;
  /** First message the servant says when the wizard opens. */
  opener: (currentValue: TValue) => string;
}

/** A streaming patch op (subset of RFC 6902) the model emits inside ```patch fences. */
export interface WizardPatchOp {
  op: 'replace' | 'add' | 'remove';
  path: string;
  value?: unknown;
}

export interface WizardPatch {
  ops: WizardPatchOp[];
  rationale?: string;
}
