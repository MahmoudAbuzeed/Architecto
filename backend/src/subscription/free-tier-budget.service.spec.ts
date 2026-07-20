import { FreeTierBudgetService } from './free-tier-budget.service';

// Defaults (no env override): MONTHLY_USD=500, DAILY cap DISABLED (0) so a
// front-loaded launch can draw the whole monthly pool early.
const MONTH_BUDGET_CENTS = 500 * 100; // 50_000

describe('FreeTierBudgetService', () => {
  let prisma: {
    freeTierSpendLedger: { findUnique: jest.Mock; upsert: jest.Mock };
  };
  let featureFlags: { isEnabled: jest.Mock };
  let service: FreeTierBudgetService;

  beforeEach(() => {
    prisma = {
      freeTierSpendLedger: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue(undefined),
      },
    };
    // Default: free live AI enabled (missing/true flag). Override per-test.
    featureFlags = { isEnabled: jest.fn().mockReturnValue(true) };
    service = new FreeTierBudgetService(prisma as any, featureFlags as any);
  });

  describe('costCents', () => {
    it('prices Haiku at $1/$5 per 1M', () => {
      // (1e6*1 + 1e6*5)/1e6 = 6 USD → 600c
      expect(service.costCents('claude-haiku-4-5', 1_000_000, 1_000_000)).toBe(
        600,
      );
    });

    it('prices Sonnet at $3/$15 per 1M', () => {
      expect(service.costCents('claude-sonnet-4-6', 1_000_000, 1_000_000)).toBe(
        1800,
      );
    });

    it('prices Opus at $15/$75 per 1M', () => {
      expect(service.costCents('claude-opus-4-8', 1_000_000, 1_000_000)).toBe(
        9000,
      );
    });

    it('prices an unknown model as Sonnet (conservative)', () => {
      expect(service.costCents('mystery-model', 1_000_000, 1_000_000)).toBe(
        1800,
      );
    });

    it('never returns negative cents', () => {
      expect(service.costCents('claude-haiku-4-5', 0, 0)).toBe(0);
    });
  });

  describe('canSpend', () => {
    const rowFor = (month: number | null, day: number | null) =>
      jest.fn((args: { where: { period: string } }) => {
        if (args.where.period.startsWith('M:')) {
          return Promise.resolve(month === null ? null : { cents: month });
        }
        return Promise.resolve(day === null ? null : { cents: day });
      });

    it('allows spend when both month and day are under budget', async () => {
      prisma.freeTierSpendLedger.findUnique = rowFor(1000, 100);
      expect(await service.canSpend()).toBe(true);
    });

    it('allows spend when no ledger rows exist yet', async () => {
      prisma.freeTierSpendLedger.findUnique = rowFor(null, null);
      expect(await service.canSpend()).toBe(true);
    });

    it('blocks spend once the monthly budget is reached', async () => {
      prisma.freeTierSpendLedger.findUnique = rowFor(MONTH_BUDGET_CENTS, 0);
      expect(await service.canSpend()).toBe(false);
    });

    it('does NOT block on a high single-day spend (daily cap off by default) while the month is under budget', async () => {
      // Front-loaded launch: a big day is fine as long as the monthly pool has room.
      prisma.freeTierSpendLedger.findUnique = rowFor(1000, 999_999);
      expect(await service.canSpend()).toBe(true);
    });

    it('blocks spend (protect-paid conserve lever) when free_ai_live flag is OFF', async () => {
      prisma.freeTierSpendLedger.findUnique = rowFor(1000, 100); // under budget
      featureFlags.isEnabled.mockImplementation(
        (key: string) => key !== 'free_ai_live',
      );
      expect(await service.canSpend()).toBe(false);
      expect(featureFlags.isEnabled).toHaveBeenCalledWith('free_ai_live');
    });
  });

  describe('record', () => {
    it('increments both the month and day ledgers by the call cost', async () => {
      await service.record('claude-haiku-4-5', 1_000_000, 1_000_000); // 600c

      expect(prisma.freeTierSpendLedger.upsert).toHaveBeenCalledTimes(2);
      const periods = prisma.freeTierSpendLedger.upsert.mock.calls.map(
        (c) => c[0].where.period,
      );
      expect(periods.some((p: string) => p.startsWith('M:'))).toBe(true);
      expect(periods.some((p: string) => p.startsWith('D:'))).toBe(true);
      for (const call of prisma.freeTierSpendLedger.upsert.mock.calls) {
        expect(call[0].update.cents).toEqual({ increment: 600 });
        expect(call[0].create.cents).toBe(600);
      }
    });

    it('is a no-op for a zero-cost call', async () => {
      await service.record('claude-haiku-4-5', 0, 0);
      expect(prisma.freeTierSpendLedger.upsert).not.toHaveBeenCalled();
    });

    it('never throws when the ledger write fails', async () => {
      prisma.freeTierSpendLedger.upsert.mockRejectedValue(new Error('db down'));
      await expect(
        service.record('claude-sonnet-4-6', 1_000_000, 1_000_000),
      ).resolves.toBeUndefined();
    });
  });
});
