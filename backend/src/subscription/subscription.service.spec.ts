import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
  ForbiddenException,
} from '@nestjs/common';
import {
  SubscriptionStatus,
  BillingCycle,
  CreditTransactionType,
} from '@prisma/client';
import { SubscriptionService } from './subscription.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { MailService } from '../mail/mail.service';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import { NormalizedSubscriptionEvent } from './providers/payment-provider.interface';
import { PlanCapabilityService } from './plan-capability.service';
import { AnalyticsService } from '../analytics/analytics.service';

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let prisma: Record<string, any>;
  let configService: Record<string, any>;
  let creditsService: Record<string, any>;
  let mailService: Record<string, any>;
  let registry: Record<string, any>;
  let lemonSqueezyService: Record<string, any>;
  let provider: Record<string, any>;

  /** Build a normalized event with sensible defaults. */
  const evt = (
    over: Partial<NormalizedSubscriptionEvent>,
  ): NormalizedSubscriptionEvent => ({
    type: 'subscription_activated',
    provider: 'LEMON_SQUEEZY',
    raw: {},
    ...over,
  });

  beforeEach(async () => {
    prisma = {
      user: { findUnique: jest.fn(), update: jest.fn().mockResolvedValue({}) },
      subscription: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        create: jest.fn().mockResolvedValue({}),
      },
    };
    configService = { get: jest.fn() };
    creditsService = {
      addCredits: jest.fn().mockResolvedValue(0),
      resetCredits: jest.fn().mockResolvedValue(0),
    };
    mailService = {
      sendCancellationConfirmEmail: jest.fn().mockResolvedValue(undefined),
      sendSubscriptionActivatedEmail: jest.fn().mockResolvedValue(undefined),
      sendAdminNewSubscriptionEmail: jest.fn().mockResolvedValue(undefined),
      sendSubscriptionRenewedEmail: jest.fn().mockResolvedValue(undefined),
      sendPaymentFailedEmail: jest.fn().mockResolvedValue(undefined),
      sendAdminPaymentFailedEmail: jest.fn().mockResolvedValue(undefined),
      sendSubscriptionCancelledEmail: jest.fn().mockResolvedValue(undefined),
      sendTopUpConfirmEmail: jest.fn().mockResolvedValue(undefined),
    };

    // A single configurable provider stand-in. supportsAutoRenew=true so the
    // default activation path mirrors a recurring provider (Stripe/LS/Paddle).
    provider = {
      id: 'LEMON_SQUEEZY',
      featureFlagKey: 'payment_lemonsqueezy',
      supportsAutoRenew: true,
      supportsPortal: true,
      createSubscriptionCheckout: jest.fn(),
      createTopUpCheckout: jest.fn(),
      cancelSubscription: jest.fn().mockResolvedValue(true),
      changePlan: jest.fn().mockResolvedValue(true),
      getInvoicePortalUrl: jest.fn(),
    };
    registry = { get: jest.fn().mockReturnValue(provider) };

    lemonSqueezyService = { parseWebhookEvent: jest.fn() };

    // Capability service stand-in: returns each plan's own hardcoded limits
    // (i.e. no admin overrides), so getPlans output matches the config defaults.
    const capabilities = {
      getEffectiveLimitsFor: jest.fn(
        (plan: { limits: unknown }) => plan.limits,
      ),
      isGranted: jest.fn().mockReturnValue(true),
      isAssigned: jest.fn().mockReturnValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
        { provide: CreditsService, useValue: creditsService },
        { provide: MailService, useValue: mailService },
        { provide: PaymentProviderRegistry, useValue: registry },
        { provide: LemonSqueezyService, useValue: lemonSqueezyService },
        { provide: PlanCapabilityService, useValue: capabilities },
        { provide: AnalyticsService, useValue: { track: jest.fn() } },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);
  });

  // ─── getPlans ──────────────────────────────────────────────────────────────

  describe('getPlans', () => {
    it('returns plans and topUps arrays', () => {
      const result = service.getPlans();
      expect(Array.isArray(result.plans)).toBe(true);
      expect(Array.isArray(result.topUps)).toBe(true);
      expect(result.plans.find((p) => p.slug === 'free')!.price).toBe(0);
      expect(result.topUps.length).toBeGreaterThan(0);
    });
  });

  // ─── createCheckoutUrl ─────────────────────────────────────────────────────

  describe('createCheckoutUrl', () => {
    beforeEach(() => {
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test User',
      });
      prisma.subscription.findUnique.mockResolvedValue(null);
    });

    it('throws BadRequestException for invalid plan slug', async () => {
      await expect(
        service.createCheckoutUrl('user-1', 'nonexistent', 'monthly', 'STRIPE'),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException for free plan', async () => {
      await expect(
        service.createCheckoutUrl('user-1', 'free', 'monthly', 'STRIPE'),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly', 'STRIPE'),
      ).rejects.toThrow(NotFoundException);
    });

    it('delegates to the chosen provider and returns the checkout URL', async () => {
      provider.createSubscriptionCheckout.mockResolvedValue({
        url: 'https://pay.example.com/co/1',
      });
      const url = await service.createCheckoutUrl(
        'user-1',
        'pro',
        'monthly',
        'STRIPE',
      );
      expect(registry.get).toHaveBeenCalledWith('STRIPE');
      expect(provider.createSubscriptionCheckout).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          planSlug: 'pro',
          billing: 'monthly',
        }),
      );
      expect(url).toBe('https://pay.example.com/co/1');
    });

    it('changes plan in-place for a same-provider renewing subscription', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        provider: 'STRIPE',
        providerSubscriptionId: 'sub-abc',
      });
      configService.get.mockReturnValue('http://app.example.com');
      const url = await service.createCheckoutUrl(
        'user-1',
        'pro-plus',
        'monthly',
        'STRIPE',
      );
      expect(provider.changePlan).toHaveBeenCalledWith(
        'sub-abc',
        'pro-plus',
        'monthly',
      );
      expect(provider.createSubscriptionCheckout).not.toHaveBeenCalled();
      expect(url).toContain('upgraded=1');
    });

    it('rejects switching to the exact same plan + billing', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        provider: 'STRIPE',
        providerSubscriptionId: 'sub-abc',
      });
      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly', 'STRIPE'),
      ).rejects.toThrow(BadRequestException);
      expect(provider.changePlan).not.toHaveBeenCalled();
    });

    it('creates a fresh checkout for a cancelled existing subscription', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.CANCELLED,
        billingCycle: BillingCycle.MONTHLY,
        provider: 'STRIPE',
        providerSubscriptionId: 'sub-abc',
      });
      provider.createSubscriptionCheckout.mockResolvedValue({
        url: 'https://pay.example.com/co/new',
      });
      const url = await service.createCheckoutUrl(
        'user-1',
        'pro-plus',
        'monthly',
        'STRIPE',
      );
      expect(provider.changePlan).not.toHaveBeenCalled();
      expect(provider.createSubscriptionCheckout).toHaveBeenCalled();
      expect(url).toBe('https://pay.example.com/co/new');
    });

    it('creates a fresh checkout for admin-managed subscriptions', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        provider: 'STRIPE',
        providerSubscriptionId: 'admin-grant-1',
      });
      provider.createSubscriptionCheckout.mockResolvedValue({
        url: 'https://pay.example.com/co/new',
      });
      await service.createCheckoutUrl(
        'user-1',
        'pro-plus',
        'monthly',
        'STRIPE',
      );
      expect(provider.changePlan).not.toHaveBeenCalled();
      expect(provider.createSubscriptionCheckout).toHaveBeenCalled();
    });

    it.each(['referral-abc', 'daypass-abc'])(
      'creates a fresh checkout (no processor call) for a time-boxed grant %s',
      async (subId) => {
        prisma.subscription.findUnique.mockResolvedValue({
          userId: 'user-1',
          planSlug: 'pro-plus',
          status: SubscriptionStatus.ACTIVE,
          billingCycle: BillingCycle.MONTHLY,
          provider: 'STRIPE',
          providerSubscriptionId: subId,
        });
        provider.createSubscriptionCheckout.mockResolvedValue({
          url: 'https://pay.example.com/co/new',
        });
        const url = await service.createCheckoutUrl(
          'user-1',
          'pro',
          'monthly',
          'STRIPE',
        );
        expect(provider.changePlan).not.toHaveBeenCalled();
        expect(url).toBe('https://pay.example.com/co/new');
      },
    );

    it('falls back to a fresh checkout when the processor has no such subscription (404)', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro-plus',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        provider: 'STRIPE',
        providerSubscriptionId: 'sub-gone',
      });
      provider.changePlan.mockRejectedValueOnce(
        Object.assign(new Error('Request failed with status code 404'), {
          response: { status: 404 },
        }),
      );
      provider.createSubscriptionCheckout.mockResolvedValue({
        url: 'https://pay.example.com/co/new',
      });
      const url = await service.createCheckoutUrl(
        'user-1',
        'pro',
        'monthly',
        'STRIPE',
      );
      expect(provider.changePlan).toHaveBeenCalled();
      expect(url).toBe('https://pay.example.com/co/new');
    });

    it('returns 503 and does NOT open a second checkout when a plan change fails otherwise', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro-plus',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        provider: 'STRIPE',
        providerSubscriptionId: 'sub-abc',
      });
      provider.changePlan.mockRejectedValueOnce(
        Object.assign(new Error('Request failed with status code 422'), {
          response: { status: 422 },
        }),
      );
      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly', 'STRIPE'),
      ).rejects.toThrow(ServiceUnavailableException);
      expect(provider.createSubscriptionCheckout).not.toHaveBeenCalled();
    });
  });

  // ─── createTopUpCheckout ───────────────────────────────────────────────────

  describe('createTopUpCheckout', () => {
    it('throws BadRequestException for invalid top-up slug', async () => {
      await expect(
        service.createTopUpCheckout('user-1', 'nonexistent', 'STRIPE'),
      ).rejects.toThrow(BadRequestException);
    });

    it('delegates to the provider and returns the URL', async () => {
      prisma.user.findUnique.mockResolvedValue({
        email: 't@e.com',
        name: 'T',
      });
      provider.createTopUpCheckout.mockResolvedValue({
        url: 'https://pay.example.com/topup',
      });
      const url = await service.createTopUpCheckout(
        'user-1',
        'topup-small',
        'STRIPE',
      );
      expect(provider.createTopUpCheckout).toHaveBeenCalledWith(
        expect.objectContaining({ topUpSlug: 'topup-small' }),
      );
      expect(url).toBe('https://pay.example.com/topup');
    });
  });

  // ─── getSubscription / getInvoicePortalUrl ─────────────────────────────────

  describe('getSubscription', () => {
    it('returns null when none exists', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);
      expect(await service.getSubscription('user-1')).toBeNull();
    });

    it('returns subscription with plan + portal capability', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'pro',
        provider: 'LEMON_SQUEEZY',
        status: SubscriptionStatus.ACTIVE,
      });
      const result = await service.getSubscription('user-1');
      expect(result!.plan!.slug).toBe('pro');
      expect(result!.supportsPortal).toBe(true);
    });
  });

  describe('getInvoicePortalUrl', () => {
    it('returns null when no customer id', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        provider: 'LEMON_SQUEEZY',
        providerCustomerId: '',
      });
      expect(await service.getInvoicePortalUrl('user-1')).toBeNull();
    });

    it('returns the provider portal url', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        provider: 'LEMON_SQUEEZY',
        providerCustomerId: 'cust-1',
      });
      provider.getInvoicePortalUrl.mockResolvedValue('https://portal');
      const result = await service.getInvoicePortalUrl('user-1');
      expect(result!.url).toBe('https://portal');
    });

    it('returns null when the provider has no portal', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        provider: 'PAYMOB',
        providerCustomerId: 'cust-1',
      });
      registry.get.mockReturnValue({ supportsPortal: false });
      expect(await service.getInvoicePortalUrl('user-1')).toBeNull();
    });
  });

  // ─── cancelSubscription ────────────────────────────────────────────────────

  describe('cancelSubscription', () => {
    it('throws NotFoundException when no subscription found', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);
      await expect(service.cancelSubscription('user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ForbiddenException when not active', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        status: SubscriptionStatus.CANCELLED,
        providerSubscriptionId: '1',
      });
      await expect(service.cancelSubscription('user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('cancels via provider API for regular subscriptions', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        status: SubscriptionStatus.ACTIVE,
        provider: 'STRIPE',
        providerSubscriptionId: '12345',
        planSlug: 'pro',
        currentPeriodEnd: new Date(),
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      const result = await service.cancelSubscription('user-1');
      expect(provider.cancelSubscription).toHaveBeenCalledWith('12345');
      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: SubscriptionStatus.CANCELLED,
          }),
        }),
      );
      expect(result.message).toContain('cancelled');
    });

    it('skips provider API for internally-managed subscriptions', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        status: SubscriptionStatus.ACTIVE,
        provider: 'LEMON_SQUEEZY',
        providerSubscriptionId: 'admin-manual-1',
        planSlug: 'pro',
        currentPeriodEnd: new Date(),
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.cancelSubscription('user-1');
      expect(provider.cancelSubscription).not.toHaveBeenCalled();
    });
  });

  // ─── handleProviderWebhook ─────────────────────────────────────────────────

  describe('handleProviderWebhook', () => {
    it('grants credits on activation', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);
      prisma.subscription.upsert.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({
          type: 'subscription_activated',
          provider: 'STRIPE',
          providerSubscriptionId: 'sub-1',
          userId: 'user-1',
          planSlug: 'pro',
          billing: 'monthly',
          status: 'active',
        }),
      );

      expect(prisma.subscription.upsert).toHaveBeenCalled();
      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'user-1',
        expect.any(Number),
        CreditTransactionType.SUBSCRIPTION_GRANT,
        expect.any(String),
      );
    });

    it('cancels a previous DIFFERENT-provider subscription on activation', async () => {
      const oldProvider = {
        cancelSubscription: jest.fn().mockResolvedValue(true),
      };
      registry.get.mockImplementation((id: string) =>
        id === 'PADDLE' ? oldProvider : provider,
      );
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        provider: 'PADDLE',
        providerSubscriptionId: 'old-paddle-sub',
        status: SubscriptionStatus.ACTIVE,
      });
      prisma.subscription.upsert.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({
          type: 'subscription_activated',
          provider: 'STRIPE',
          providerSubscriptionId: 'new-stripe-sub',
          userId: 'user-1',
          planSlug: 'pro',
          billing: 'monthly',
          status: 'active',
        }),
      );

      expect(oldProvider.cancelSubscription).toHaveBeenCalledWith(
        'old-paddle-sub',
      );
    });

    it('does not cancel an internally-managed previous subscription', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        provider: 'LEMON_SQUEEZY',
        providerSubscriptionId: 'admin-grant-1',
        status: SubscriptionStatus.ACTIVE,
      });
      prisma.subscription.upsert.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({
          type: 'subscription_activated',
          provider: 'STRIPE',
          providerSubscriptionId: 'new-sub',
          userId: 'user-1',
          planSlug: 'pro-plus',
          billing: 'monthly',
          status: 'active',
        }),
      );

      expect(provider.cancelSubscription).not.toHaveBeenCalled();
    });

    it('does not grant credits when activation status is not active', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);
      prisma.subscription.upsert.mockResolvedValue({});
      await service.handleProviderWebhook(
        evt({
          type: 'subscription_activated',
          providerSubscriptionId: 'sub-1',
          userId: 'user-1',
          planSlug: 'pro',
          status: 'paused',
        }),
      );
      expect(creditsService.addCredits).not.toHaveBeenCalled();
    });

    it('sends admin email on activation for one-time providers', async () => {
      registry.get.mockReturnValue({ ...provider, supportsAutoRenew: false });
      prisma.subscription.findUnique.mockResolvedValue(null);
      prisma.subscription.upsert.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({
          type: 'subscription_activated',
          provider: 'PAYMOB',
          providerSubscriptionId: 'paymob-order-9',
          userId: 'user-1',
          planSlug: 'pro',
          status: 'active',
        }),
      );
      expect(mailService.sendAdminNewSubscriptionEmail).toHaveBeenCalled();
    });

    it('resets credits on renewal and sends admin email on the initial paid invoice', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        billingCycle: BillingCycle.MONTHLY,
        creditsPerPeriod: 1430000,
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({
          type: 'subscription_renewed',
          providerSubscriptionId: 'sub-1',
          isInitialPayment: true,
        }),
      );

      expect(creditsService.resetCredits).toHaveBeenCalledWith(
        'user-1',
        1430000,
      );
      expect(mailService.sendAdminNewSubscriptionEmail).toHaveBeenCalled();
      expect(mailService.sendSubscriptionRenewedEmail).not.toHaveBeenCalled();
    });

    it('sends renewal email on a non-initial paid invoice', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        billingCycle: BillingCycle.MONTHLY,
        creditsPerPeriod: 1430000,
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({ type: 'subscription_renewed', providerSubscriptionId: 'sub-1' }),
      );

      expect(mailService.sendSubscriptionRenewedEmail).toHaveBeenCalled();
      expect(mailService.sendAdminNewSubscriptionEmail).not.toHaveBeenCalled();
    });

    it('marks PAST_DUE on payment failure', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({
          type: 'subscription_payment_failed',
          providerSubscriptionId: 'sub-1',
        }),
      );

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: SubscriptionStatus.PAST_DUE },
        }),
      );
    });

    it('marks EXPIRED on expiry', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleProviderWebhook(
        evt({ type: 'subscription_expired', providerSubscriptionId: 'sub-1' }),
      );

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: SubscriptionStatus.EXPIRED,
          }),
        }),
      );
    });

    it('grants a Pro day pass (not credits) on top-up', async () => {
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });
      await service.handleProviderWebhook(
        evt({
          type: 'topup_paid',
          userId: 'user-1',
          topUpSlug: 'topup-small',
        }),
      );
      // A top-up is a day pass — no raw credits are granted.
      expect(creditsService.addCredits).not.toHaveBeenCalled();
      // Creates a non-renewing daypass- Pro grant and seeds Pro credits so the
      // user isn't treated as degraded.
      expect(prisma.subscription.create).toHaveBeenCalled();
      const created = prisma.subscription.create.mock.calls[0][0].data;
      expect(created.planSlug).toBe('pro');
      expect(created.providerSubscriptionId).toMatch(/^daypass-/);
      expect(creditsService.resetCredits).toHaveBeenCalledWith(
        'user-1',
        1_430_000,
      );
      // Confirmation email quotes days (topup-small = 3 days), not credits.
      expect(mailService.sendTopUpConfirmEmail).toHaveBeenCalledWith(
        't@e.com',
        'T',
        3,
        expect.any(String),
      );
    });

    it('ignores unhandled events', async () => {
      await expect(
        service.handleProviderWebhook(evt({ type: 'unhandled' })),
      ).resolves.toBeUndefined();
    });
  });

  // ─── handleLemonSqueezyWebhook (back-compat alias) ─────────────────────────

  describe('handleLemonSqueezyWebhook', () => {
    it('parses via the LS provider and dispatches', async () => {
      lemonSqueezyService.parseWebhookEvent.mockReturnValue(
        evt({
          type: 'subscription_renewed',
          providerSubscriptionId: 'sub-1',
        }),
      );
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        billingCycle: BillingCycle.MONTHLY,
        creditsPerPeriod: 1430000,
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_success',
        data: {},
        meta: {},
      });

      expect(lemonSqueezyService.parseWebhookEvent).toHaveBeenCalled();
      expect(creditsService.resetCredits).toHaveBeenCalled();
    });
  });

  // ─── Referral Pro-Day Grants ─────────────────────────────────────────────

  describe('grantProReferralDays', () => {
    it('creates a non-renewing referral- Pro grant when the user has no sub', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);

      const res = await service.grantProReferralDays('user-1', 7);

      expect(res.outcome).toBe('activated');
      expect(prisma.subscription.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            planSlug: 'pro',
            status: SubscriptionStatus.ACTIVE,
          }),
        }),
      );
      const created = prisma.subscription.create.mock.calls[0][0].data;
      expect(created.providerSubscriptionId).toMatch(/^referral-/);
      // Seeds Pro credits so the user isn't treated as degraded → real Pro model.
      expect(creditsService.resetCredits).toHaveBeenCalledWith(
        'user-1',
        1_430_000,
      );
    });

    it('banks the days (and never touches the sub) when the user already pays', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'ls-live-123',
        currentPeriodEnd: new Date(Date.now() + 30 * 864e5),
      });

      const res = await service.grantProReferralDays('user-1', 7);

      expect(res.outcome).toBe('banked');
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: { bankedProReferralDays: { increment: 7 } },
        }),
      );
      expect(prisma.subscription.create).not.toHaveBeenCalled();
      expect(prisma.subscription.update).not.toHaveBeenCalled();
    });

    it('stacks onto an unexpired referral grant by extending its period', async () => {
      const existingEnd = new Date(Date.now() + 3 * 864e5);
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'referral-abc',
        currentPeriodEnd: existingEnd,
      });

      const res = await service.grantProReferralDays('user-1', 7);

      expect(res.outcome).toBe('activated');
      expect(prisma.subscription.update).toHaveBeenCalled();
      const newEnd: Date =
        prisma.subscription.update.mock.calls[0][0].data.currentPeriodEnd;
      // 3 days remaining + 7 new = ~10 days out (stacked, not reset to 7).
      expect(newEnd.getTime()).toBeGreaterThan(existingEnd.getTime());
    });

    it('overwrites a lapsed (expired) paid sub row with a referral grant', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        status: SubscriptionStatus.EXPIRED,
        providerSubscriptionId: 'ls-live-123',
        currentPeriodEnd: new Date(Date.now() - 864e5),
      });

      await service.grantProReferralDays('user-1', 7);

      expect(prisma.subscription.update).toHaveBeenCalled();
      const data = prisma.subscription.update.mock.calls[0][0].data;
      expect(data.status).toBe(SubscriptionStatus.ACTIVE);
      expect(data.providerSubscriptionId).toMatch(/^referral-/);
    });
  });

  describe('grantPurchasedProDays (day passes)', () => {
    it('creates a non-renewing daypass- Pro grant when the user has no sub', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);

      const res = await service.grantPurchasedProDays('user-1', 3);

      expect(res.outcome).toBe('activated');
      const created = prisma.subscription.create.mock.calls[0][0].data;
      expect(created.planSlug).toBe('pro');
      expect(created.providerSubscriptionId).toMatch(/^daypass-/);
      expect(creditsService.resetCredits).toHaveBeenCalledWith(
        'user-1',
        1_430_000,
      );
    });

    it('banks the days when the user already has a paid sub', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'ls-live-123',
        currentPeriodEnd: new Date(Date.now() + 30 * 864e5),
      });

      const res = await service.grantPurchasedProDays('user-1', 7);

      expect(res.outcome).toBe('banked');
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { bankedProReferralDays: { increment: 7 } },
        }),
      );
      expect(prisma.subscription.create).not.toHaveBeenCalled();
    });

    it('activates (does not bank) when the only sub is an ACTIVE free-plan row', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'free',
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'admin-123',
        currentPeriodEnd: new Date(Date.now() + 30 * 864e5),
      });

      const res = await service.grantPurchasedProDays('user-1', 7);

      expect(res.outcome).toBe('activated');
      const data = prisma.subscription.update.mock.calls[0][0].data;
      expect(data.planSlug).toBe('pro');
      expect(data.providerSubscriptionId).toMatch(/^daypass-/);
      // 7 days from now, not stacked on the free row's own period end.
      const days = (data.currentPeriodEnd.getTime() - Date.now()) / 864e5;
      expect(days).toBeGreaterThan(6.9);
      expect(days).toBeLessThan(7.1);
      expect(prisma.user.update).not.toHaveBeenCalledWith(
        expect.objectContaining({
          data: { bankedProReferralDays: { increment: 7 } },
        }),
      );
    });

    it('stacks onto an unexpired referral grant (keeps the existing id)', async () => {
      const existingEnd = new Date(Date.now() + 3 * 864e5);
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'referral-abc',
        currentPeriodEnd: existingEnd,
      });

      await service.grantPurchasedProDays('user-1', 7);

      const data = prisma.subscription.update.mock.calls[0][0].data;
      // Existing time-boxed id is preserved; days extend the same grant.
      expect(data.providerSubscriptionId).toBe('referral-abc');
      expect(data.currentPeriodEnd.getTime()).toBeGreaterThan(
        existingEnd.getTime(),
      );
    });
  });

  describe('applyBankedReferralDays', () => {
    it('no-ops when nothing is banked', async () => {
      prisma.user.findUnique.mockResolvedValue({ bankedProReferralDays: 0 });
      expect(await service.applyBankedReferralDays('user-1')).toBe(false);
      expect(prisma.subscription.create).not.toHaveBeenCalled();
    });

    it('leaves days banked while the user still has active paid access', async () => {
      prisma.user.findUnique.mockResolvedValue({ bankedProReferralDays: 14 });
      prisma.subscription.findUnique.mockResolvedValue({
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'ls-live-123',
        currentPeriodEnd: new Date(Date.now() + 864e5),
      });

      expect(await service.applyBankedReferralDays('user-1')).toBe(false);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('activates banked days for a user sitting on an ACTIVE free-plan row', async () => {
      prisma.user.findUnique.mockResolvedValue({ bankedProReferralDays: 7 });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'free',
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: 'admin-123',
        currentPeriodEnd: new Date(Date.now() + 30 * 864e5),
      });

      expect(await service.applyBankedReferralDays('user-1')).toBe(true);
      expect(prisma.subscription.update.mock.calls[0][0].data.planSlug).toBe(
        'pro',
      );
    });

    it('activates banked days and clears the bank once the user is free', async () => {
      prisma.user.findUnique.mockResolvedValue({ bankedProReferralDays: 14 });
      prisma.subscription.findUnique.mockResolvedValue(null);

      expect(await service.applyBankedReferralDays('user-1')).toBe(true);
      expect(prisma.subscription.create).toHaveBeenCalled();
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: { bankedProReferralDays: { decrement: 14 } },
        }),
      );
    });
  });
});
