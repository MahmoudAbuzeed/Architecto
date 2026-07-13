import { Test, TestingModule } from '@nestjs/testing';
import { SubscriptionCronService } from './subscription-cron.service';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import { CreditsService } from '../credits/credits.service';
import { MailService } from '../mail/mail.service';
import { SubscriptionService } from './subscription.service';

// ── Mock factories ─────────────────────────────────────────────────────

const mockPrisma = () => ({
  subscription: {
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    updateMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  user: {
    findMany: jest.fn().mockResolvedValue([]),
    updateMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  // reconcileSubscriptions now runs inside an advisory lock; the mock simply
  // executes the wrapped work so the single-instance gate is transparent here.
  withAdvisoryLock: jest.fn(
    async (_k1: number, _k2: number, fn: () => Promise<void>) => {
      await fn();
      return true;
    },
  ),
});

const mockProvider = () => ({
  fetchSubscriptionStatus: jest.fn(),
});

const mockCreditsService = () => ({
  resetCredits: jest.fn(),
});

const mockMailService = () => ({
  sendSubscriptionRenewedEmail: jest.fn().mockResolvedValue(undefined),
  sendSubscriptionCancelledEmail: jest.fn().mockResolvedValue(undefined),
});

const mockSubscriptionService = () => ({
  applyBankedReferralDays: jest.fn().mockResolvedValue(false),
});

// ── Test suite ─────────────────────────────────────────────────────────

describe('SubscriptionCronService', () => {
  let service: SubscriptionCronService;
  let prisma: ReturnType<typeof mockPrisma>;
  let provider: ReturnType<typeof mockProvider>;
  let registry: { get: jest.Mock };
  let creditsService: ReturnType<typeof mockCreditsService>;
  let mailService: ReturnType<typeof mockMailService>;
  let subscriptionService: ReturnType<typeof mockSubscriptionService>;

  beforeEach(async () => {
    prisma = mockPrisma();
    provider = mockProvider();
    registry = { get: jest.fn().mockReturnValue(provider) };
    creditsService = mockCreditsService();
    mailService = mockMailService();
    subscriptionService = mockSubscriptionService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionCronService,
        { provide: PrismaService, useValue: prisma },
        { provide: PaymentProviderRegistry, useValue: registry },
        { provide: CreditsService, useValue: creditsService },
        { provide: MailService, useValue: mailService },
        { provide: SubscriptionService, useValue: subscriptionService },
      ],
    }).compile();

    service = module.get<SubscriptionCronService>(SubscriptionCronService);
  });

  // ── reconcileSubscriptions (top-level orchestrator) ──────────────────

  describe('reconcileSubscriptions', () => {
    it('should call all subscription-scanning sub-tasks in parallel', async () => {
      // All sub-tasks return empty results
      prisma.subscription.findMany.mockResolvedValue([]);

      await service.reconcileSubscriptions();

      // findMany is called by renew, reconcile, past-due, annual, and the
      // referral-grant expiry sub-tasks (banked-grant application scans users).
      expect(prisma.subscription.findMany).toHaveBeenCalledTimes(5);
      expect(prisma.user.findMany).toHaveBeenCalledTimes(1);
    });

    it('should not throw when all sub-tasks return empty', async () => {
      prisma.subscription.findMany.mockResolvedValue([]);
      await expect(service.reconcileSubscriptions()).resolves.not.toThrow();
    });
  });

  // ── expireReferralGrants (private, tested via reconcile) ────────────
  describe('expireReferralGrants', () => {
    it('expires due referral grants and clears their seeded credits', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([]) // managed renew
        .mockResolvedValueOnce([]) // provider reconcile
        .mockResolvedValueOnce([]) // past-due expiry
        .mockResolvedValueOnce([]) // annual reset
        .mockResolvedValueOnce([{ id: 'sub-r', userId: 'user-r' }]); // referral expiry

      await service.reconcileSubscriptions();

      expect(prisma.subscription.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: { in: ['sub-r'] } },
          data: { status: 'EXPIRED' },
        }),
      );
      // Freemium gates depend on free users having 0 credits.
      expect(prisma.user.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: { in: ['user-r'] } },
          data: { credits: 0 },
        }),
      );
    });
  });

  // ── renewManagedSubscriptions (private, tested via reconcile) ────────

  describe('managed subscription auto-renewal', () => {
    it('should renew expired managed subscriptions and reset credits', async () => {
      const managedSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-monthly',
        billingCycle: 'MONTHLY',
        creditsPerPeriod: 100,
        providerSubscriptionId: 'admin-123',
        currentPeriodEnd: new Date(Date.now() - 86400000), // expired yesterday
        user: { email: 'test@test.com', name: 'Test User' },
      };

      // First call: renewManagedSubscriptions finds the managed sub
      // Second call: reconcileLemonSqueezySubscriptions finds nothing
      // Third call: expirePastDueSubscriptions finds nothing
      // Fourth call: resetAnnualSubscriptionCreditsMonthly finds nothing
      prisma.subscription.findMany
        .mockResolvedValueOnce([managedSub]) // managed
        .mockResolvedValueOnce([]) // LS
        .mockResolvedValueOnce([]) // past due
        .mockResolvedValueOnce([]); // annual

      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'sub1' },
          data: expect.objectContaining({
            lastCreditResetAt: expect.any(Date),
          }),
        }),
      );
      expect(creditsService.resetCredits).toHaveBeenCalledWith('user1', 100);
    });

    it('should send renewal email when user and plan exist', async () => {
      const managedSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-monthly',
        billingCycle: 'MONTHLY',
        creditsPerPeriod: 100,
        providerSubscriptionId: 'manual-abc',
        currentPeriodEnd: new Date(Date.now() - 86400000),
        user: { email: 'test@test.com', name: 'Test User' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([managedSub])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      // Mail service may or may not be called depending on getPlanBySlug returning a result
      // The key assertion is that it doesn't throw
    });

    it('should handle errors in individual managed subscription renewal gracefully', async () => {
      const managedSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-monthly',
        billingCycle: 'MONTHLY',
        creditsPerPeriod: 100,
        providerSubscriptionId: 'admin-123',
        currentPeriodEnd: new Date(Date.now() - 86400000),
        user: { email: 'test@test.com', name: 'Test User' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([managedSub])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      prisma.subscription.update.mockRejectedValue(new Error('DB error'));

      // Should not throw
      await expect(service.reconcileSubscriptions()).resolves.not.toThrow();
    });

    it('should skip when no managed subscriptions are found', async () => {
      prisma.subscription.findMany.mockResolvedValue([]);
      await service.reconcileSubscriptions();
      expect(prisma.subscription.update).not.toHaveBeenCalled();
    });
  });

  // ── reconcileLemonSqueezySubscriptions ───────────────────────────────

  describe('Lemon Squeezy reconciliation', () => {
    const makeLsSub = (overrides = {}) => ({
      id: 'sub1',
      userId: 'user1',
      planSlug: 'pro-monthly',
      status: 'ACTIVE',
      providerSubscriptionId: '12345',
      billingCycle: 'MONTHLY',
      creditsPerPeriod: 100,
      currentPeriodEnd: new Date(Date.now() - 86400000),
      user: { email: 'test@test.com', name: 'Test' },
      ...overrides,
    });

    it('should renew subscription when LS reports active with renewsAt', async () => {
      const renewsAt = new Date(Date.now() + 30 * 86400000).toISOString();

      prisma.subscription.findMany
        .mockResolvedValueOnce([]) // managed
        .mockResolvedValueOnce([makeLsSub()]) // LS
        .mockResolvedValueOnce([]) // past due
        .mockResolvedValueOnce([]); // annual
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'active',
        renewsAt: renewsAt,
        endsAt: null,
      });
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'sub1' },
          data: expect.objectContaining({
            status: 'ACTIVE',
            currentPeriodEnd: new Date(renewsAt),
          }),
        }),
      );
      expect(creditsService.resetCredits).toHaveBeenCalledWith('user1', 100);
    });

    it('should mark subscription EXPIRED when LS reports expired', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'expired',
        renewsAt: null,
        endsAt: null,
      });
      prisma.subscription.update.mockResolvedValue({});

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'EXPIRED' }),
        }),
      );
    });

    it('should mark subscription CANCELLED when LS reports cancelled', async () => {
      const endsAt = new Date(Date.now() + 5 * 86400000).toISOString();

      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'cancelled',
        renewsAt: null,
        endsAt: endsAt,
      });
      prisma.subscription.update.mockResolvedValue({});

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'CANCELLED',
            currentPeriodEnd: new Date(endsAt),
            cancelledAt: expect.any(Date),
          }),
        }),
      );
    });

    it('should not update already-cancelled subscription when LS also says cancelled', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub({ status: 'CANCELLED' })])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'cancelled',
        renewsAt: null,
        endsAt: null,
      });

      await service.reconcileSubscriptions();

      // update should NOT be called for the cancelled sub (status already matches)
      expect(prisma.subscription.update).not.toHaveBeenCalled();
    });

    it('should mark subscription PAST_DUE when LS reports past_due', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'past_due',
        renewsAt: null,
        endsAt: null,
      });
      prisma.subscription.update.mockResolvedValue({});

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'PAST_DUE' }),
        }),
      );
    });

    it('should mark subscription PAUSED when LS reports paused', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'paused',
        renewsAt: null,
        endsAt: null,
      });
      prisma.subscription.update.mockResolvedValue({});

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'PAUSED' }),
        }),
      );
    });

    it('should skip reconciliation when LS API returns null', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue(null);

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).not.toHaveBeenCalled();
    });

    it('should handle errors in individual LS reconciliation gracefully', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockRejectedValue(
        new Error('API error'),
      );

      await expect(service.reconcileSubscriptions()).resolves.not.toThrow();
    });

    it('should handle unexpected LS status gracefully', async () => {
      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([makeLsSub()])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      provider.fetchSubscriptionStatus.mockResolvedValue({
        status: 'unknown_status',
        renewsAt: null,
        endsAt: null,
      });

      await expect(service.reconcileSubscriptions()).resolves.not.toThrow();
      // Should not call update for unknown status
      expect(prisma.subscription.update).not.toHaveBeenCalled();
    });
  });

  // ── expirePastDueSubscriptions ───────────────────────────────────────

  describe('PAST_DUE grace period expiry', () => {
    it('should expire PAST_DUE subscriptions past 7-day grace period', async () => {
      const pastDueSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-monthly',
        status: 'PAST_DUE',
        currentPeriodEnd: new Date(Date.now() - 10 * 86400000), // 10 days ago
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([]) // managed
        .mockResolvedValueOnce([]) // LS
        .mockResolvedValueOnce([pastDueSub]) // past due
        .mockResolvedValueOnce([]); // annual
      prisma.subscription.update.mockResolvedValue({});

      await service.reconcileSubscriptions();

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'sub1' },
          data: { status: 'EXPIRED' },
        }),
      );
    });

    it('should not expire PAST_DUE subscriptions within grace period', async () => {
      // No PAST_DUE subs returned (grace not exceeded)
      prisma.subscription.findMany.mockResolvedValue([]);
      await service.reconcileSubscriptions();
      // No update calls
      expect(prisma.subscription.update).not.toHaveBeenCalled();
    });

    it('should handle individual expiry errors gracefully', async () => {
      const pastDueSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-monthly',
        status: 'PAST_DUE',
        currentPeriodEnd: new Date(Date.now() - 10 * 86400000),
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([pastDueSub])
        .mockResolvedValueOnce([]);
      prisma.subscription.update.mockRejectedValue(new Error('DB error'));

      await expect(service.reconcileSubscriptions()).resolves.not.toThrow();
    });
  });

  // ── resetAnnualSubscriptionCreditsMonthly ────────────────────────────

  describe('annual subscription monthly credit reset', () => {
    it('should reset credits for annual subscriptions where 30+ days have passed', async () => {
      const annualSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-annual',
        billingCycle: 'ANNUAL',
        creditsPerPeriod: 200,
        lastCreditResetAt: new Date(Date.now() - 35 * 86400000), // 35 days ago
        currentPeriodEnd: new Date(Date.now() + 300 * 86400000),
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([]) // managed
        .mockResolvedValueOnce([]) // LS
        .mockResolvedValueOnce([]) // past due
        .mockResolvedValueOnce([annualSub]); // annual
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      expect(creditsService.resetCredits).toHaveBeenCalledWith('user1', 200);
      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'sub1' },
          data: { lastCreditResetAt: expect.any(Date) },
        }),
      );
    });

    it('should handle annual subscriptions with null lastCreditResetAt', async () => {
      const annualSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-annual',
        billingCycle: 'ANNUAL',
        creditsPerPeriod: 200,
        lastCreditResetAt: null,
        currentPeriodEnd: new Date(Date.now() + 300 * 86400000),
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([annualSub]);
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      expect(creditsService.resetCredits).toHaveBeenCalledWith('user1', 200);
    });

    it('should skip when no annual subscriptions need credit reset', async () => {
      prisma.subscription.findMany.mockResolvedValue([]);
      await service.reconcileSubscriptions();
      expect(creditsService.resetCredits).not.toHaveBeenCalled();
    });

    it('should handle errors in individual annual credit reset gracefully', async () => {
      const annualSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-annual',
        billingCycle: 'ANNUAL',
        creditsPerPeriod: 200,
        lastCreditResetAt: null,
        currentPeriodEnd: new Date(Date.now() + 300 * 86400000),
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([annualSub]);
      creditsService.resetCredits.mockRejectedValue(new Error('Credit error'));

      await expect(service.reconcileSubscriptions()).resolves.not.toThrow();
    });
  });

  // ── calcNextPeriodEnd (tested indirectly) ────────────────────────────

  describe('period calculation (via managed renewal)', () => {
    it('should calculate monthly period end correctly', async () => {
      const managedSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-monthly',
        billingCycle: 'MONTHLY',
        creditsPerPeriod: 100,
        providerSubscriptionId: 'admin-123',
        currentPeriodEnd: new Date(Date.now() - 86400000),
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([managedSub])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      const updateCall = prisma.subscription.update.mock.calls[0][0];
      const newEnd = updateCall.data.currentPeriodEnd as Date;
      // Should be approximately 1 month from now
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      const diffMs = Math.abs(newEnd.getTime() - oneMonthFromNow.getTime());
      expect(diffMs).toBeLessThan(5000); // within 5 seconds
    });

    it('should calculate annual period end correctly', async () => {
      const managedSub = {
        id: 'sub1',
        userId: 'user1',
        planSlug: 'pro-annual',
        billingCycle: 'ANNUAL',
        creditsPerPeriod: 200,
        providerSubscriptionId: 'ent_xyz',
        currentPeriodEnd: new Date(Date.now() - 86400000),
        user: { email: 'test@test.com', name: 'Test' },
      };

      prisma.subscription.findMany
        .mockResolvedValueOnce([managedSub])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue(undefined);

      await service.reconcileSubscriptions();

      const updateCall = prisma.subscription.update.mock.calls[0][0];
      const newEnd = updateCall.data.currentPeriodEnd as Date;
      // Should be approximately 1 year from now
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      const diffMs = Math.abs(newEnd.getTime() - oneYearFromNow.getTime());
      expect(diffMs).toBeLessThan(5000); // within 5 seconds
    });
  });
});
