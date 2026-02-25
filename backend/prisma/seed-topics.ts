import { PrismaClient, LearnCategory, LearnerLevel } from '@prisma/client';
import { SYSTEM_DESIGN_TOPICS } from '../src/learn/topics.config';
import { PROBLEM_SOLVING_TOPICS } from '../src/learn/topics-problem-solving.config';
import { DATA_STRUCTURES_TOPICS } from '../src/learn/topics-data-structures.config';
import { DESIGN_PATTERNS_TOPICS } from '../src/learn/topics-design-patterns.config';

const prisma = new PrismaClient();

const CATEGORY_TOPIC_MAP: { category: LearnCategory; topics: typeof SYSTEM_DESIGN_TOPICS }[] = [
  { category: 'SYSTEM_DESIGN', topics: SYSTEM_DESIGN_TOPICS },
  { category: 'PROBLEM_SOLVING', topics: PROBLEM_SOLVING_TOPICS },
  { category: 'DATA_STRUCTURES', topics: DATA_STRUCTURES_TOPICS },
  { category: 'DESIGN_PATTERNS', topics: DESIGN_PATTERNS_TOPICS },
];

async function main() {
  console.log('Seeding LearnTopic table...');

  let created = 0;
  let updated = 0;

  for (const { category, topics } of CATEGORY_TOPIC_MAP) {
    for (const topic of topics) {
      const level = topic.level as LearnerLevel;

      await prisma.learnTopic.upsert({
        where: { slug: topic.slug },
        create: {
          slug: topic.slug,
          title: topic.title,
          description: topic.description,
          category,
          level,
          order: topic.order,
          estimatedMinutes: topic.estimatedMinutes,
          learningObjectives: topic.learningObjectives,
          isActive: true,
        },
        update: {
          title: topic.title,
          description: topic.description,
          category,
          level,
          order: topic.order,
          estimatedMinutes: topic.estimatedMinutes,
          learningObjectives: topic.learningObjectives,
        },
      });

      const existing = await prisma.learnTopic.findUnique({ where: { slug: topic.slug } });
      if (existing) {
        updated++;
      } else {
        created++;
      }
    }
  }

  const total = await prisma.learnTopic.count();
  console.log(`Done! Total topics in DB: ${total} (seeded ${CATEGORY_TOPIC_MAP.reduce((n, c) => n + c.topics.length, 0)} topics)`);
}

main()
  .catch((e) => {
    console.error('Error seeding topics:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
