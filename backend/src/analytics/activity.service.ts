import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TrackActivityBatchDto } from './activity.dto';

/**
 * Ingest for first-party user activity events (page views, time-on-page
 * deltas, key interactions). Same fire-and-forget posture as
 * AnalyticsService.track(): tracking must never break the request it rides
 * on, so failures are swallowed and logged at debug.
 */
@Injectable()
export class ActivityService {
  private readonly logger = new Logger(ActivityService.name);

  constructor(private prisma: PrismaService) {}

  async ingest(userId: string, dto: TrackActivityBatchDto): Promise<void> {
    const rows = dto.events
      .filter((e) => e.type !== 'interaction' || !!e.name)
      .map((e) => ({
        userId,
        sessionId: dto.sessionId,
        eventType: e.type,
        path: e.path,
        name: e.name ?? null,
        durationMs: e.durationMs ?? null,
        referrer: e.referrer ?? null,
        metadata: (e.metadata as Prisma.InputJsonValue) ?? undefined,
      }));
    if (rows.length === 0) return;

    try {
      await this.prisma.activityEvent.createMany({ data: rows });
    } catch (err) {
      this.logger.debug(
        `activity batch (${rows.length} events) not recorded: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }
}
