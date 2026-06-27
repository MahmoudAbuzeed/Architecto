import type { PlanConfig } from './plans.config';

/**
 * The fixed catalog of plan-level *capabilities* — the boolean keys in
 * `PlanConfig.limits` that decide what each plan can do. This is the single
 * source of truth for:
 *   - which capability keys are admin-toggleable per plan (the "fixed known set")
 *   - each capability's human label/description for the admin UI
 *   - the optional link to a global FeatureFlag (the "unified catalog" rule:
 *     a capability is granted only if assigned to the plan AND, when linked, the
 *     global flag is enabled)
 *
 * Adding a NEW capability requires a code change here PLUS enforcement logic
 * (a guard/check that reads it) — assignment alone does nothing without it.
 */
export type CapabilityKey = Extract<
  keyof PlanConfig['limits'],
  | 'learnTopics'
  | 'iacExport'
  | 'cicdIntegration'
  | 'sharedWorkspace'
  | 'adrLog'
  | 'priorityAi'
  | 'generateTopics'
  | 'careerPaths'
  | 'companyPrep'
  | 'candidateScreening'
  | 'voiceListen'
>;

export interface CapabilityDef {
  key: CapabilityKey;
  label: string;
  description: string;
  category: string;
  /** Linked global FeatureFlag key; when set, the capability is only granted if that flag is enabled. */
  featureFlagKey?: string;
}

export const CAPABILITY_CATALOG: CapabilityDef[] = [
  {
    key: 'learnTopics',
    label: 'Full learning curriculum',
    description: 'Access to the complete Learn topic catalog.',
    category: 'learn',
  },
  {
    key: 'generateTopics',
    label: 'AI topic generation',
    description: 'Generate custom learning topics on demand.',
    category: 'learn',
  },
  {
    key: 'careerPaths',
    label: 'Career path creation',
    description: 'Build guided, role-based learning roadmaps.',
    category: 'learn',
  },
  {
    key: 'companyPrep',
    label: 'Company-specific interview prep',
    description: 'Tailored prep tracks for specific companies.',
    category: 'learn',
  },
  {
    key: 'iacExport',
    label: 'IaC export',
    description: 'Export designs as Infrastructure-as-Code.',
    category: 'design',
  },
  {
    key: 'priorityAi',
    label: 'Priority AI',
    description: 'Top-tier model (Opus) for generation.',
    category: 'design',
  },
  {
    key: 'cicdIntegration',
    label: 'CI/CD integration',
    description: 'Connect repositories for CI/CD analysis.',
    category: 'design',
    featureFlagKey: 'cicd',
  },
  {
    key: 'sharedWorkspace',
    label: 'Shared design workspace',
    description: 'Collaborative team workspace for designs.',
    category: 'team',
    featureFlagKey: 'teams',
  },
  {
    key: 'adrLog',
    label: 'Architecture Decision Log',
    description: 'Team ADR log on designs.',
    category: 'team',
    featureFlagKey: 'teams',
  },
  {
    key: 'candidateScreening',
    label: 'AI candidate screening',
    description: 'Enterprise AI candidate screening.',
    category: 'enterprise',
    featureFlagKey: 'candidate_screening',
  },
  {
    key: 'voiceListen',
    label: 'Voice — AI reads aloud',
    description:
      'Text-to-speech "Listen" / voice mode (Google Cloud TTS). Paid metered API, so reserved for paid plans. Also requires the global voice_listen flag.',
    category: 'features',
    featureFlagKey: 'voice_listen',
  },
];

export const CAPABILITY_KEYS: CapabilityKey[] = CAPABILITY_CATALOG.map(
  (c) => c.key,
);

export function getCapabilityDef(key: string): CapabilityDef | undefined {
  return CAPABILITY_CATALOG.find((c) => c.key === key);
}
