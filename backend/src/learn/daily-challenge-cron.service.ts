import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { LearnGamificationService } from './learn-gamification.service';
import { LearnCategory } from '@prisma/client';

@Injectable()
export class DailyChallengeCronService {
  private readonly logger = new Logger(DailyChallengeCronService.name);

  constructor(
    private prisma: PrismaService,
    private gamification: LearnGamificationService,
  ) {}

  /**
   * Pre-generate daily challenges at midnight (00:05) so users don't wait for AI.
   */
  @Cron('0 5 0 * * *')
  async preGenerateDailyChallenges() {
    const today = new Date().toISOString().split('T')[0];
    this.logger.log(`Pre-generating daily challenges for ${today}...`);

    try {
      // Find all categories that have at least one enrolled user
      const enrolledCategories = await this.prisma.learnerProfile.findMany({
        select: { category: true },
        distinct: ['category'],
      });

      const categories = enrolledCategories.map((p) => p.category);
      this.logger.log(`Found ${categories.length} enrolled categories`);

      // Check which already have a daily challenge for today
      const existing = await this.prisma.dailyChallenge.findMany({
        where: { date: today, category: { in: categories } },
        select: { category: true },
      });
      const existingSet = new Set(existing.map((e) => e.category));

      const missing = categories.filter((c) => !existingSet.has(c));
      if (!missing.length) {
        this.logger.log('All daily challenges already generated');
        return;
      }

      this.logger.log(`Generating ${missing.length} missing daily challenges...`);

      // Generate in batches of 5 to avoid overloading the AI service
      const BATCH_SIZE = 5;
      let created = 0;
      for (let i = 0; i < missing.length; i += BATCH_SIZE) {
        const batch = missing.slice(i, i + BATCH_SIZE);
        const results = await Promise.allSettled(
          batch.map((category) =>
            this.gamification.createDailyChallengeForCategoryCron(category, today),
          ),
        );
        created += results.filter((r) => r.status === 'fulfilled' && r.value).length;
      }

      this.logger.log(`Pre-generated ${created}/${missing.length} daily challenges for ${today}`);
    } catch (err) {
      this.logger.error(`Failed to pre-generate daily challenges: ${err}`);
    }
  }
}
