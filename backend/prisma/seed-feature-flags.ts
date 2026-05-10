/**
 * Feature-flag seed data. Each flag is upserted on `key` so adding a new
 * flag won't override its current `enabled` state in production —
 * intentional, since prod toggles via the admin UI rather than through code.
 */
import { PrismaClient } from '@prisma/client';

interface FeatureFlagSeed {
  key: string;
  label: string;
  category: string;
  enabled: boolean;
}

const FEATURE_FLAGS: FeatureFlagSeed[] = [
  { key: 'learn', label: 'Learning Module', category: 'modules', enabled: true },
  { key: 'interview', label: 'Interview Mode', category: 'modules', enabled: true },
  { key: 'gallery', label: 'Public Gallery', category: 'modules', enabled: true },
  { key: 'teams', label: 'Team Collaboration', category: 'modules', enabled: true },
  { key: 'analyze', label: 'Architecture Analysis', category: 'modules', enabled: true },
  { key: 'cicd', label: 'CI/CD Integration', category: 'modules', enabled: false },
  { key: 'analytics', label: 'Analytics Features', category: 'modules', enabled: false },
  { key: 'career_paths', label: 'Career Paths', category: 'features', enabled: true },
  { key: 'leaderboard', label: 'Leaderboard', category: 'features', enabled: true },
  { key: 'referrals', label: 'Referral System', category: 'features', enabled: true },
  { key: 'templates', label: 'Template Gallery', category: 'features', enabled: true },
  { key: 'whiteboard', label: 'Team Whiteboard', category: 'features', enabled: true },
  { key: 'daily_challenges', label: 'Daily Challenges', category: 'features', enabled: true },
  { key: 'certificates', label: 'Certificate Generation', category: 'features', enabled: true },
  { key: 'voice_input', label: 'Voice Input (Speech-to-Text)', category: 'features', enabled: true },
  { key: 'voice_listen', label: 'Voice Listen (Text-to-Speech)', category: 'features', enabled: true },
  { key: 'enterprise_dashboard', label: 'Enterprise Dashboard', category: 'enterprise', enabled: true },
  { key: 'company_prep', label: 'Company-Specific Interview Prep', category: 'features', enabled: true },
  { key: 'candidate_screening', label: 'AI Candidate Screening', category: 'enterprise', enabled: true },
  { key: 'kpi_dashboard', label: 'Team KPI Dashboard', category: 'enterprise', enabled: true },
];

export async function seedFeatureFlags(prisma: PrismaClient): Promise<void> {
  for (const flag of FEATURE_FLAGS) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: {
        key: flag.key,
        label: flag.label,
        description: `Controls the ${flag.label.toLowerCase()} feature`,
        enabled: flag.enabled,
        category: flag.category,
      },
    });
  }
  console.log(`Seeded ${FEATURE_FLAGS.length} feature flags`);
}
