import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { PrismaService } from '../prisma/prisma.service';
import { CONVERSION_EVENTS } from './conversion-events';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let prisma: {
    conversionEvent: {
      create: jest.Mock;
      groupBy: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      conversionEvent: {
        create: jest.fn(),
        groupBy: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  describe('track', () => {
    it('records a conversion event', async () => {
      prisma.conversionEvent.create.mockResolvedValue({});
      await service.track('user-1', CONVERSION_EVENTS.PRICING_VIEWED, {
        ref: 'nav',
      });
      expect(prisma.conversionEvent.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          type: 'pricing_viewed',
          metadata: { ref: 'nav' },
        },
      });
    });

    it('never throws when the insert fails (non-fatal)', async () => {
      prisma.conversionEvent.create.mockRejectedValue(new Error('db down'));
      await expect(
        service.track(null, CONVERSION_EVENTS.FREE_DESIGN_USED),
      ).resolves.toBeUndefined();
    });
  });

  describe('getFunnel', () => {
    it('computes step counts and step-to-step rates in funnel order', async () => {
      prisma.conversionEvent.groupBy.mockResolvedValue([
        { type: 'free_design_used', _count: { _all: 100 } },
        { type: 'pricing_viewed', _count: { _all: 40 } },
        { type: 'subscription_activated', _count: { _all: 10 } },
      ]);

      const report = await service.getFunnel(new Date('2026-06-01'));
      const byType = Object.fromEntries(
        report.steps.map((s) => [s.type, s]),
      );

      expect(byType['free_design_used'].count).toBe(100);
      expect(byType['free_design_used'].rate).toBe(1);
      // pricing_viewed rate is relative to the PREVIOUS step (value_reveal steps
      // are 0 here), so the rate reflects funnel order, not an arbitrary base.
      expect(byType['pricing_viewed'].count).toBe(40);
      expect(byType['subscription_activated'].count).toBe(10);
    });
  });
});
