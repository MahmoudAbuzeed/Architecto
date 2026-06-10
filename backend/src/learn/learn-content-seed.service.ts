import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SD_QUIZ_BANK } from './sd-quiz-bank.config';
import { runInBackground } from '../common/utils/run-in-background';

/**
 * Seeds curated learn content from compiled configs at application boot.
 *
 * Why here and not only in prisma/seed-*.ts: the CLI seed pipeline runs via
 * ts-node against source files and is non-fatal by design — when it fails in
 * production it fails SILENTLY and the content gap ships (exactly what
 * happened with the SD quiz bank). This service is compiled into dist/, has
 * no ts-node/src dependency, runs on every boot, and is idempotent: it only
 * writes when the database content differs from the config bank.
 */
@Injectable()
export class LearnContentSeedService implements OnModuleInit {
  private readonly logger = new Logger(LearnContentSeedService.name);

  constructor(private prisma: PrismaService) {}

  onModuleInit() {
    // Non-blocking: boot must not wait on (or fail because of) seeding.
    runInBackground(this.seedSdQuizzes(), 'learn-content-seed.sdQuizzes', {
      logger: this.logger,
    });
  }

  /** Sync the SD quiz bank into LearnQuiz/LearnQuizQuestion. Idempotent. */
  async seedSdQuizzes(): Promise<void> {
    let created = 0;
    let updated = 0;
    let unchanged = 0;

    for (const quiz of SD_QUIZ_BANK) {
      const { topicSlug, phase, questions } = quiz;

      try {
        let record = await this.prisma.learnQuiz.findFirst({
          where: { topicSlug, phase },
        });

        if (record) {
          // Cheap drift check: same count + same question texts in order.
          const existing = await this.prisma.learnQuizQuestion.findMany({
            where: { quizId: record.id },
            orderBy: { order: 'asc' },
            select: { question: true, correctAnswer: true },
          });
          const same =
            existing.length === questions.length &&
            existing.every(
              (q, i) =>
                q.question === questions[i].question &&
                q.correctAnswer === questions[i].correctAnswer,
            );
          if (same) {
            unchanged++;
            continue;
          }
          await this.prisma.learnQuizQuestion.deleteMany({
            where: { quizId: record.id },
          });
          updated++;
        } else {
          record = await this.prisma.learnQuiz.create({
            data: { topicSlug, phase, order: 0 },
          });
          created++;
        }

        for (const q of questions) {
          await this.prisma.learnQuizQuestion.create({
            data: { quizId: record.id, ...q },
          });
        }
      } catch (err) {
        // One bad quiz must not block the rest of the bank.
        this.logger.warn(
          `Seeding quiz for "${topicSlug}" failed: ${String(err)}`,
        );
      }
    }

    if (created > 0 || updated > 0) {
      this.logger.log(
        `SD quiz bank synced: ${created} created, ${updated} updated, ${unchanged} unchanged`,
      );
    }
  }
}
