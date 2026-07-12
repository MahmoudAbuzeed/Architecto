import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LearnGamificationService } from './learn-gamification.service';
import { LeagueService } from './league.service';
import { LearnCachePrewarmService } from './learn-cache-prewarm.service';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';

/**
 * Scheduled maintenance for Learn gamification.
 *  - Nightly: decay stale MASTERED topics → "needs refresh".
 *  - Weekly (Mon): regenerate banked streak freezes.
 * The weekly job is the consolidation point for future weekly work (leagues,
 * coop-quest rollover).
 */
@Injectable()
export class LearnMaintenanceCronService {
  private readonly logger = new Logger(LearnMaintenanceCronService.name);

  constructor(
    private readonly gamification: LearnGamificationService,
    private readonly leagues: LeagueService,
    private readonly prewarm: LearnCachePrewarmService,
    private readonly prisma: PrismaService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async nightlyMasteryDecay(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    // Advisory lock: run on exactly one instance so mastery isn't decayed twice.
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.LEARN_NIGHTLY_DECAY,
      async () => {
        try {
          await this.gamification.applyMasteryDecay();
        } catch (e) {
          this.logger.warn(`Mastery decay failed: ${(e as Error).message}`);
        }
      },
    );
  }

  // Monday 00:10 UTC — the consolidation point for all weekly work.
  @Cron('10 0 * * 1')
  async weeklyMaintenance(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    // Advisory lock: run on exactly one instance so freezes aren't regenerated
    // and leagues aren't finalized more than once.
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.LEARN_WEEKLY_MAINT,
      async () => {
        try {
          await this.gamification.regenerateFreezes();
        } catch (e) {
          this.logger.warn(
            `Streak-freeze regen failed: ${(e as Error).message}`,
          );
        }
        try {
          await this.leagues.finalizeWeeklyLeagues();
        } catch (e) {
          this.logger.warn(`League finalize failed: ${(e as Error).message}`);
        }
      },
    );
  }

  // 03:00 UTC — staggered after the 02:00 mastery decay so the two don't spike
  // DB + Anthropic load together. No-ops unless LEARN_CACHE_PREWARM=true.
  @Cron('0 3 * * *')
  async nightlyCachePrewarm(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    if (process.env.LEARN_CACHE_PREWARM !== 'true') return;
    // Advisory lock: run on exactly one instance so we don't pay to author the
    // same ROOT turns from multiple replicas.
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.LEARN_CACHE_PREWARM,
      async () => {
        try {
          const summary = await this.prewarm.prewarmRootTurns();
          this.logger.log(`Cache prewarm: ${JSON.stringify(summary)}`);
        } catch (e) {
          this.logger.warn(`Cache prewarm failed: ${(e as Error).message}`);
        }
      },
    );
  }
}
