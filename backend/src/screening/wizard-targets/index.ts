import type { PrismaService } from '../../prisma/prisma.service';
import type { WizardTargetConfig, WizardTargetType } from './types';
import { makeStepQuizTarget } from './step-quiz';
import { makeStepCodingTarget } from './step-coding';
import { makeStepChatTarget } from './step-chat';
import { makeStepSystemDesignTarget } from './step-system-design';
import { makeBlueprintJobDescriptionTarget } from './blueprint-job-description';
import {
  makeCultureValuesTarget,
  makeTrackDescriptionTarget,
  makeMustHaveSkillsTarget,
  makeNiceToHaveSkillsTarget,
  makeTechStackTarget,
} from './standards-fields';
import { makeStepDocumentReviewTarget } from './step-document-review';
import { makeStepRefactoringTarget } from './step-refactoring';
import { makeStepCustomTarget } from './step-custom';
import {
  makeBlueprintNameTaglineTarget,
  makeStepCompanyRequirementsTarget,
} from './blueprint-meta';

/**
 * Build the registry. Called once from ScreeningService — every target gets
 * the same PrismaService instance so they can authorize / load context.
 *
 * Add new targets here as they're built.
 */
export function buildWizardTargetRegistry(
  prisma: PrismaService,
): Record<WizardTargetType, WizardTargetConfig | undefined> {
  const registry: Partial<Record<WizardTargetType, WizardTargetConfig>> = {
    STEP_QUIZ: makeStepQuizTarget(prisma) as WizardTargetConfig,
    STEP_CODING: makeStepCodingTarget(prisma),
    STEP_CHAT: makeStepChatTarget(prisma),
    STEP_SYSTEM_DESIGN: makeStepSystemDesignTarget(prisma),
    BLUEPRINT_JOB_DESCRIPTION: makeBlueprintJobDescriptionTarget(prisma),
    STANDARDS_CULTURE_VALUES: makeCultureValuesTarget(prisma),
    TRACK_DESCRIPTION: makeTrackDescriptionTarget(prisma),
    TRACK_MUST_HAVE_SKILLS: makeMustHaveSkillsTarget(prisma),
    TRACK_NICE_TO_HAVE_SKILLS: makeNiceToHaveSkillsTarget(prisma),
    TRACK_TECH_STACK: makeTechStackTarget(prisma),
    STEP_DOCUMENT_REVIEW: makeStepDocumentReviewTarget(prisma),
    STEP_REFACTORING: makeStepRefactoringTarget(prisma),
    STEP_CUSTOM: makeStepCustomTarget(prisma),
    BLUEPRINT_NAME_TAGLINE: makeBlueprintNameTaglineTarget(prisma),
    STEP_COMPANY_REQUIREMENTS: makeStepCompanyRequirementsTarget(prisma),
  };

  // Targets that haven't been wired up yet return undefined and the controller
  // raises a 404 — no silent placeholders.
  return registry as Record<WizardTargetType, WizardTargetConfig | undefined>;
}

export type { WizardTargetType } from './types';
export type { WizardTargetConfig, WizardPatch, WizardPatchOp } from './types';
