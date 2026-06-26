/**
 * Plan ↔ capability seed data. Each (planSlug, capabilityKey) row is upserted
 * with `update: {}` so seeding NEVER overrides a value an admin has already set
 * via the admin Plan Features UI — same convention as seed-feature-flags.ts.
 *
 * Defaults are derived from the hardcoded `limits` booleans in plans.config.ts,
 * so a fresh DB behaves identically to the previous code-only matrix.
 */
import { PrismaClient } from '@prisma/client';
import { PLANS } from '../src/subscription/plans.config';
import { CAPABILITY_KEYS } from '../src/subscription/capabilities.config';

export async function seedPlanCapabilities(prisma: PrismaClient): Promise<void> {
  let count = 0;
  for (const plan of PLANS) {
    for (const key of CAPABILITY_KEYS) {
      const enabled = Boolean(plan.limits[key]);
      await prisma.planCapability.upsert({
        where: {
          planSlug_capabilityKey: { planSlug: plan.slug, capabilityKey: key },
        },
        update: {},
        create: { planSlug: plan.slug, capabilityKey: key, enabled },
      });
      count++;
    }
  }
  console.log(`Seeded ${count} plan capabilities`);
}
