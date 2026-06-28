import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  ConversionEventType,
  CONVERSION_FUNNEL_ORDER,
} from './conversion-events';

export interface FunnelStep {
  type: string;
  count: number;
  /** Conversion rate from the previous step (0–1). 1 for the first step. */
  rate: number;
}

export interface FunnelReport {
  since: string;
  steps: FunnelStep[];
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Fire-and-forget conversion event insert. Tracking must NEVER break the
   * request it's attached to, so any failure is swallowed (logged at debug) —
   * same non-fatal posture as the low-credit emails and seeding.
   */
  async track(
    userId: string | null,
    type: ConversionEventType,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.prisma.conversionEvent.create({
        data: {
          userId: userId ?? undefined,
          type,
          metadata: (metadata as Prisma.InputJsonValue) ?? undefined,
        },
      });
    } catch (err) {
      this.logger.debug(
        `conversion event '${type}' not recorded: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  /**
   * Funnel counts per event type since `since`, with step-to-step conversion
   * rates computed in canonical funnel order.
   */
  async getFunnel(since: Date): Promise<FunnelReport> {
    const grouped = await this.prisma.conversionEvent.groupBy({
      by: ['type'],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    });

    const counts = new Map<string, number>(
      grouped.map((g) => [g.type, g._count._all]),
    );

    let prev = 0;
    const steps: FunnelStep[] = CONVERSION_FUNNEL_ORDER.map((type, idx) => {
      const count = counts.get(type) ?? 0;
      const rate = idx === 0 ? 1 : prev > 0 ? count / prev : 0;
      prev = count;
      return { type, count, rate };
    });

    return { since: since.toISOString(), steps };
  }
}
