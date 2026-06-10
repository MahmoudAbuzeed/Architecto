/**
 * Seeds the curated SYSTEM_DESIGN quiz bank (one 5-question quiz per topic).
 *
 * Content lives in src/learn/sd-quiz-bank*.config.ts so it is importable by
 * both this seeder and the config-validation spec. Idempotent: re-running
 * replaces each quiz's questions with the current bank (same pattern as
 * seed-gamification.ts), so content fixes ship with a redeploy.
 *
 * Standalone: npx ts-node -P tsconfig.seed.json prisma/seed-sd-quizzes.ts
 */
import { PrismaClient } from '@prisma/client';
import { SD_QUIZ_BANK } from '../src/learn/sd-quiz-bank.config';

const prisma = new PrismaClient();

async function main() {
  console.log(`Seeding ${SD_QUIZ_BANK.length} SYSTEM_DESIGN topic quizzes...`);

  let created = 0;
  let updated = 0;

  for (const quiz of SD_QUIZ_BANK) {
    const { topicSlug, phase, questions } = quiz;

    let quizRecord = await prisma.learnQuiz.findFirst({
      where: { topicSlug, phase },
    });
    if (!quizRecord) {
      quizRecord = await prisma.learnQuiz.create({
        data: { topicSlug, phase, order: 0 },
      });
      created++;
    } else {
      updated++;
    }

    // Replace questions wholesale so content edits to the bank propagate.
    await prisma.learnQuizQuestion.deleteMany({
      where: { quizId: quizRecord.id },
    });
    for (const q of questions) {
      await prisma.learnQuizQuestion.create({
        data: { quizId: quizRecord.id, ...q },
      });
    }
  }

  console.log(
    `SD quizzes seeded: ${created} created, ${updated} updated, ${SD_QUIZ_BANK.reduce(
      (s, q) => s + q.questions.length,
      0,
    )} questions total.`,
  );
}

main()
  .catch((e) => {
    console.error('seed-sd-quizzes failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
