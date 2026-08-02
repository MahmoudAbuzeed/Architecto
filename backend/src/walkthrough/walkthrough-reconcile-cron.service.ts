import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';
import { WalkthroughService } from './walkthrough.service';

/**
 * Recovers walkthroughs stranded in 'generating' by a generator process that
 * died mid-stream (rolling deploy, crash, hung AI call) before it could write a
 * terminal status. Without this they sit stuck forever — a partial one bricked
 * behind a dead-end error, a zero-step one re-running a full billable generation
 * on every reload. Runs on exactly one instance via an advisory lock so the
 * sweep isn't duplicated across horizontal replicas.
 */
@Injectable()
export class WalkthroughReconcileCronService {
  private readonly logger = new Logger(WalkthroughReconcileCronService.name);

  constructor(
    private readonly walkthrough: WalkthroughService,
    private readonly prisma: PrismaService,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async reconcile(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.WALKTHROUGH_RECONCILE,
      async () => {
        try {
          await this.walkthrough.reconcileStaleWalkthroughs();
        } catch (e) {
          this.logger.warn(
            `Walkthrough reconcile failed: ${(e as Error).message}`,
          );
        }
      },
    );
  }
}
