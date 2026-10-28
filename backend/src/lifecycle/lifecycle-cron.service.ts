import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';
import { LifecycleService } from './lifecycle.service';

/**
 * Hourly founder check-in dispatcher. Hourly (not daily) so each user gets the
 * email at 10:00 in their own timezone; LifecycleService does the local-hour
 * gating and the once-ever claim. Runs at :05 — the top of the hour is already
 * crowded (subscription / reminder / reconcile crons exhaust the 3-connection
 * pool at :00, see CLAUDE.md "Known failure signatures").
 */
@Injectable()
export class LifecycleCronService {
  private readonly logger = new Logger(LifecycleCronService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly lifecycle: LifecycleService,
  ) {}

  @Cron('5 * * * *')
  async sendFounderCheckins(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    if (!this.lifecycle.isEnabled()) return; // flag `lifecycle_checkins`, fail-closed
    try {
      await this.prisma.withAdvisoryLock(
        CRON_LOCK.NAMESPACE,
        CRON_LOCK.LIFECYCLE_CHECKINS,
        async () => {
          await this.lifecycle.runCheckins(new Date());
        },
      );
    } catch (err) {
      this.logger.error(`Founder check-in cron failed: ${String(err)}`);
    }
  }
}
