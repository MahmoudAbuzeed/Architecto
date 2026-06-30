import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LearnGamificationService } from './learn-gamification.service';
import { LeagueService } from './league.service';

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
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async nightlyMasteryDecay(): Promise<void> {
    try {
      await this.gamification.applyMasteryDecay();
    } catch (e) {
      this.logger.warn(`Mastery decay failed: ${(e as Error).message}`);
    }
  }

  // Monday 00:10 UTC — the consolidation point for all weekly work.
  @Cron('10 0 * * 1')
  async weeklyMaintenance(): Promise<void> {
    try {
      await this.gamification.regenerateFreezes();
    } catch (e) {
      this.logger.warn(`Streak-freeze regen failed: ${(e as Error).message}`);
    }
    try {
      await this.leagues.finalizeWeeklyLeagues();
    } catch (e) {
      this.logger.warn(`League finalize failed: ${(e as Error).message}`);
    }
  }
}
