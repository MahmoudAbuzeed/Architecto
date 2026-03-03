import { PrismaClient, LearnCategory, LearnerLevel } from '@prisma/client';
import { SYSTEM_DESIGN_TOPICS } from '../src/learn/topics.config';
import { PROBLEM_SOLVING_TOPICS } from '../src/learn/topics-problem-solving.config';
import { DATA_STRUCTURES_TOPICS } from '../src/learn/topics-data-structures.config';
import { DESIGN_PATTERNS_TOPICS } from '../src/learn/topics-design-patterns.config';
import { DEVOPS_TOPICS } from '../src/learn/topics-devops.config';
import { FRONTEND_TOPICS } from '../src/learn/topics-frontend.config';
import { BACKEND_TOPICS } from '../src/learn/topics-backend.config';
import { MOBILE_TOPICS } from '../src/learn/topics-mobile.config';
import { AI_ML_TOPICS } from '../src/learn/topics-ai-ml.config';
import { SECURITY_TOPICS } from '../src/learn/topics-security.config';
import { DATA_ENGINEERING_TOPICS } from '../src/learn/topics-data-engineering.config';
import { IOS_TOPICS } from '../src/learn/topics-ios.config';
import { ANDROID_TOPICS } from '../src/learn/topics-android.config';
import { MICROSERVICES_TOPICS } from '../src/learn/topics-microservices.config';
import { TESTING_TOPICS } from '../src/learn/topics-testing.config';
import { CROSS_PLATFORM_TOPICS } from '../src/learn/topics-cross-platform.config';

const prisma = new PrismaClient();

const CATEGORY_TOPIC_MAP: { category: LearnCategory; topics: typeof SYSTEM_DESIGN_TOPICS }[] = [
  { category: 'SYSTEM_DESIGN', topics: SYSTEM_DESIGN_TOPICS },
  { category: 'PROBLEM_SOLVING', topics: PROBLEM_SOLVING_TOPICS },
  { category: 'DATA_STRUCTURES', topics: DATA_STRUCTURES_TOPICS },
  { category: 'DESIGN_PATTERNS', topics: DESIGN_PATTERNS_TOPICS },
  { category: 'DEVOPS', topics: DEVOPS_TOPICS },
  { category: 'FRONTEND', topics: FRONTEND_TOPICS },
  { category: 'BACKEND', topics: BACKEND_TOPICS },
  { category: 'MOBILE', topics: MOBILE_TOPICS },
  { category: 'AI_ML', topics: AI_ML_TOPICS },
  { category: 'SECURITY', topics: SECURITY_TOPICS },
  { category: 'DATA_ENGINEERING', topics: DATA_ENGINEERING_TOPICS },
  { category: 'IOS', topics: IOS_TOPICS },
  { category: 'ANDROID', topics: ANDROID_TOPICS },
  { category: 'MICROSERVICES', topics: MICROSERVICES_TOPICS },
  { category: 'TESTING', topics: TESTING_TOPICS },
  { category: 'CROSS_PLATFORM', topics: CROSS_PLATFORM_TOPICS },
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
