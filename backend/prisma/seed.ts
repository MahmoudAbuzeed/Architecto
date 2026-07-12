/**
 * Top-level seed orchestrator.
 *
 * Domain seed data lives in sibling files:
 *   - seed-templates.ts          — system-design starter templates
 *   - seed-templates-extra.ts    — additional templates
 *   - seed-feature-flags.ts      — feature-flag rows
 *   - seed-questions.ts          — interview questions
 *   - seed-topics.ts             — learn topics
 *   - seed-coding-questions.ts   — coding interview questions
 *   - seed-gamification.ts       — gamification data
 *
 * The first three are imported directly. The rest are invoked as separate
 * ts-node processes because they each open their own PrismaClient and are
 * intended to be runnable standalone (`npm run topics:seed`, etc.).
 */
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import path from 'path';

import { templates } from './seed-templates';
import { extraTemplates } from './seed-templates-extra';
import { seedFeatureFlags } from './seed-feature-flags';
import { seedPlanCapabilities } from './seed-plan-capabilities';

const prisma = new PrismaClient();

async function seedTemplates(): Promise<void> {
  console.log('Seeding templates...');

  // Templates have no unique slug, so we match by name + null authorId
  // (system templates). User-created templates (authorId set) are never
  // touched.
  const allTemplates = [...templates, ...extraTemplates];
  for (const template of allTemplates) {
    const existing = await prisma.template.findFirst({
      where: { name: template.name, authorId: null },
    });
    if (existing) {
      await prisma.template.update({
        where: { id: existing.id },
        data: {
          description: template.description,
          category: template.category,
          difficulty: template.difficulty,
          isFeatured: template.isFeatured ?? false,
          tags: template.tags,
          designJson: template.designJson,
        },
      });
    } else {
      await prisma.template.create({ data: template });
    }
  }

  console.log(`Seeded ${allTemplates.length} templates successfully.`);
}

async function runSubSeeders(): Promise<void> {
  const root = path.resolve(__dirname, '..');
  const tsNodeCmd = 'npx ts-node -P tsconfig.seed.json';
  const subSeeders = [
    'prisma/seed-normalized-email.ts',
    'prisma/seed-questions.ts',
    'prisma/seed-topics.ts',
    'prisma/seed-coding-questions.ts',
    'prisma/seed-gamification.ts',
    // After gamification: both seed (topicSlug, phase) quizzes and the
    // SD bank's curated questions must win for overlapping topics.
    'prisma/seed-sd-quizzes.ts',
  ];
  for (const seeder of subSeeders) {
    try {
      execSync(`${tsNodeCmd} ${seeder}`, { stdio: 'inherit', cwd: root });
    } catch (e) {
      const name = seeder.replace('prisma/', '').replace('.ts', '');
      console.warn(`${name} failed (non-fatal):`, e);
    }
  }
}

async function main(): Promise<void> {
  await seedTemplates();
  await runSubSeeders();
}

seedFeatureFlags(prisma)
  .then(() => seedPlanCapabilities(prisma))
  .then(() => main())
  .catch(console.error)
  .finally(() => prisma.$disconnect());
