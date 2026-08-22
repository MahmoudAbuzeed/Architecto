import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';

const RETENTION_DAYS = 180;

/**
 * Housekeeping for the ActivityEvent table. Raw activity rows only feed the
 * admin dashboards (max window 1 year, KPIs 30 days), so anything older than
 * 180 days is purged daily. Advisory-locked so exactly one instance runs it.
 */
@Injectable()
export class ActivityCronService {
  private readonly logger = new Logger(ActivityCronService.name);

  constructor(private prisma: PrismaService) {}

  // 04:30, offset from the 4AM signup-attempt purge.
  @Cron('30 4 * * *')
  async pruneOldActivityEvents(): Promise<void> {
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.ACTIVITY_EVENT_CLEANUP,
      async () => {
        const cutoff = new Date(
          Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000,
        );
        const { count } = await this.prisma.activityEvent.deleteMany({
          where: { createdAt: { lt: cutoff } },
        });
        if (count > 0) {
          this.logger.log(
            `Purged ${count} activity events older than ${RETENTION_DAYS}d`,
          );
        }
      },
    );
  }
}
