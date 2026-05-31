import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  NotFoundException,
  BadRequestException,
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

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let prisma: Record<string, any>;
  let configService: Record<string, any>;
  let creditsService: Record<string, any>;
  let mailService: Record<string, any>;
  let lemonSqueezyService: Record<string, any>;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
      },
      subscription: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
      },
    };

    configService = {
      get: jest.fn(),
    };

    creditsService = {
      addCredits: jest.fn(),
      resetCredits: jest.fn(),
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

    lemonSqueezyService = {
      createCheckout: jest.fn(),
      cancelSubscription: jest.fn(),
      updateSubscriptionVariant: jest.fn(),
      extractCustomData: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
        { provide: CreditsService, useValue: creditsService },
        { provide: MailService, useValue: mailService },
        { provide: LemonSqueezyService, useValue: lemonSqueezyService },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);
  });

  // ─── getPlans ──────────────────────────────────────────────────────────────

  describe('getPlans', () => {
    it('should return plans and topUps arrays', () => {
      const result = service.getPlans();
      expect(result).toHaveProperty('plans');
      expect(result).toHaveProperty('topUps');
      expect(Array.isArray(result.plans)).toBe(true);
      expect(Array.isArray(result.topUps)).toBe(true);
    });

    it('should include free plan in plans', () => {
      const result = service.getPlans();
      const free = result.plans.find((p) => p.slug === 'free');
      expect(free).toBeDefined();
      expect(free!.price).toBe(0);
    });

    it('should include top-up options', () => {
      const result = service.getPlans();
      expect(result.topUps.length).toBeGreaterThan(0);
      expect(result.topUps[0]).toHaveProperty('slug');
      expect(result.topUps[0]).toHaveProperty('credits');
    });
  });

  // ─── createCheckoutUrl ─────────────────────────────────────────────────────

  describe('createCheckoutUrl', () => {
    it('should throw BadRequestException for invalid plan slug', async () => {
      await expect(
        service.createCheckoutUrl('user-1', 'nonexistent'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for free plan', async () => {
      await expect(service.createCheckoutUrl('user-1', 'free')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when variant ID env is not set', async () => {
      configService.get.mockReturnValue('');

      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when store ID is not configured', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PRO_MONTHLY_VARIANT_ID') return 'variant-123';
        return '';
      });

      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PRO_MONTHLY_VARIANT_ID') return 'variant-123';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return checkout URL on success', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PRO_MONTHLY_VARIANT_ID') return 'variant-123';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://localhost:5173';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test User',
      });
      lemonSqueezyService.createCheckout.mockResolvedValue({
        url: 'https://checkout.lemonsqueezy.com/checkout/123',
      });

      const url = await service.createCheckoutUrl('user-1', 'pro', 'monthly');

      expect(url).toBe('https://checkout.lemonsqueezy.com/checkout/123');
      expect(lemonSqueezyService.createCheckout).toHaveBeenCalledWith(
        expect.objectContaining({
          storeId: 'store-1',
          variantId: 'variant-123',
          userId: 'user-1',
          email: 'test@example.com',
          isTopUp: false,
        }),
      );
    });

    it('should use annual variant key when billing is annual', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PRO_ANNUAL_VARIANT_ID') return 'variant-annual-123';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://localhost:5173';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test User',
      });
      lemonSqueezyService.createCheckout.mockResolvedValue({
        url: 'https://checkout.lemonsqueezy.com/checkout/456',
      });

      const url = await service.createCheckoutUrl('user-1', 'pro', 'annual');

      expect(url).toBe('https://checkout.lemonsqueezy.com/checkout/456');
      expect(lemonSqueezyService.createCheckout).toHaveBeenCalledWith(
        expect.objectContaining({
          variantId: 'variant-annual-123',
          billing: 'annual',
        }),
      );
    });

    it('should update existing LS subscription variant instead of creating new checkout (plan upgrade)', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PROPLUS_MONTHLY_VARIANT_ID') return 'variant-pro-plus';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://app.example.com';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test User',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        lemonSqueezySubscriptionId: 'ls-sub-abc',
      });

      const url = await service.createCheckoutUrl(
        'user-1',
        'pro-plus',
        'monthly',
      );

      expect(
        lemonSqueezyService.updateSubscriptionVariant,
      ).toHaveBeenCalledWith('ls-sub-abc', 'variant-pro-plus');
      expect(lemonSqueezyService.createCheckout).not.toHaveBeenCalled();
      expect(url).toBe(
        'http://app.example.com/subscription/callback?upgraded=1',
      );
    });

    it('should reject upgrade when user is already on the same plan and billing', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PRO_MONTHLY_VARIANT_ID') return 'variant-pro';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://app.example.com';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        lemonSqueezySubscriptionId: 'ls-sub-abc',
      });

      await expect(
        service.createCheckoutUrl('user-1', 'pro', 'monthly'),
      ).rejects.toThrow(BadRequestException);
      expect(
        lemonSqueezyService.updateSubscriptionVariant,
      ).not.toHaveBeenCalled();
      expect(lemonSqueezyService.createCheckout).not.toHaveBeenCalled();
    });

    it('should create new checkout when existing subscription is cancelled (no double-bill risk)', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PROPLUS_MONTHLY_VARIANT_ID') return 'variant-pro-plus';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://app.example.com';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.CANCELLED,
        billingCycle: BillingCycle.MONTHLY,
        lemonSqueezySubscriptionId: 'ls-sub-abc',
      });
      lemonSqueezyService.createCheckout.mockResolvedValue({
        url: 'https://checkout.lemonsqueezy.com/checkout/new',
      });

      const url = await service.createCheckoutUrl(
        'user-1',
        'pro-plus',
        'monthly',
      );

      expect(lemonSqueezyService.createCheckout).toHaveBeenCalled();
      expect(
        lemonSqueezyService.updateSubscriptionVariant,
      ).not.toHaveBeenCalled();
      expect(url).toBe('https://checkout.lemonsqueezy.com/checkout/new');
    });

    it('should create new checkout for admin-managed subscriptions instead of LS update', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PROPLUS_MONTHLY_VARIANT_ID') return 'variant-pro-plus';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://app.example.com';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({ email: 't@e.com', name: 'T' });
      prisma.subscription.findUnique.mockResolvedValue({
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        lemonSqueezySubscriptionId: 'admin-grant-1',
      });
      lemonSqueezyService.createCheckout.mockResolvedValue({
        url: 'https://checkout.lemonsqueezy.com/checkout/new',
      });

      const url = await service.createCheckoutUrl(
        'user-1',
        'pro-plus',
        'monthly',
      );

      expect(
        lemonSqueezyService.updateSubscriptionVariant,
      ).not.toHaveBeenCalled();
      expect(lemonSqueezyService.createCheckout).toHaveBeenCalled();
      expect(url).toBe('https://checkout.lemonsqueezy.com/checkout/new');
    });

    it('should use email as name when user has no name', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_PRO_MONTHLY_VARIANT_ID') return 'variant-123';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://localhost:5173';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: null,
      });
      lemonSqueezyService.createCheckout.mockResolvedValue({
        url: 'https://checkout.lemonsqueezy.com/checkout/789',
      });

      await service.createCheckoutUrl('user-1', 'pro', 'monthly');

      expect(lemonSqueezyService.createCheckout).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test@example.com',
        }),
      );
    });
  });

  // ─── createTopUpCheckout ───────────────────────────────────────────────────

  describe('createTopUpCheckout', () => {
    it('should throw BadRequestException for invalid top-up slug', async () => {
      await expect(
        service.createTopUpCheckout('user-1', 'nonexistent'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when variant ID is not configured', async () => {
      configService.get.mockReturnValue('');

      await expect(
        service.createTopUpCheckout('user-1', 'topup-small'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when store ID is not configured', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_TOPUP_SMALL_VARIANT_ID') return 'variant-topup';
        return '';
      });

      await expect(
        service.createTopUpCheckout('user-1', 'topup-small'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_TOPUP_SMALL_VARIANT_ID') return 'variant-topup';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.createTopUpCheckout('user-1', 'topup-small'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return checkout URL on success', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LS_TOPUP_SMALL_VARIANT_ID') return 'variant-topup';
        if (key === 'LEMONSQUEEZY_STORE_ID') return 'store-1';
        if (key === 'FRONTEND_URL') return 'http://localhost:5173';
        return '';
      });
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test User',
      });
      lemonSqueezyService.createCheckout.mockResolvedValue({
        url: 'https://checkout.lemonsqueezy.com/checkout/topup',
      });

      const url = await service.createTopUpCheckout('user-1', 'topup-small');

      expect(url).toBe('https://checkout.lemonsqueezy.com/checkout/topup');
      expect(lemonSqueezyService.createCheckout).toHaveBeenCalledWith(
        expect.objectContaining({
          isTopUp: true,
          topUpSlug: 'topup-small',
        }),
      );
    });
  });

  // ─── getSubscription ───────────────────────────────────────────────────────

  describe('getSubscription', () => {
    it('should return null when no subscription exists', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);

      const result = await service.getSubscription('user-1');
      expect(result).toBeNull();
    });

    it('should return subscription with plan details', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
      });

      const result = await service.getSubscription('user-1');

      expect(result).toBeDefined();
      expect(result!.plan).toBeDefined();
      expect(result!.plan!.slug).toBe('pro');
    });

    it('should return subscription with null plan for unknown slug', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'unknown-plan',
        status: SubscriptionStatus.ACTIVE,
      });

      const result = await service.getSubscription('user-1');

      expect(result).toBeDefined();
      expect(result!.plan).toBeNull();
    });
  });

  // ─── getInvoicePortalUrl ───────────────────────────────────────────────────

  describe('getInvoicePortalUrl', () => {
    it('should return null when no subscription exists', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);

      const result = await service.getInvoicePortalUrl('user-1');
      expect(result).toBeNull();
    });

    it('should return null when subscription has no customer ID', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        lemonSqueezyCustomerId: null,
      });

      const result = await service.getInvoicePortalUrl('user-1');
      expect(result).toBeNull();
    });

    it('should return portal URL when subscription has customer ID', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        lemonSqueezyCustomerId: 'cust-123',
      });

      const result = await service.getInvoicePortalUrl('user-1');

      expect(result).toBeDefined();
      expect(result!.url).toContain('lemonsqueezy.com');
    });
  });

  // ─── cancelSubscription ────────────────────────────────────────────────────

  describe('cancelSubscription', () => {
    it('should throw NotFoundException when no subscription found', async () => {
      prisma.subscription.findUnique.mockResolvedValue(null);

      await expect(service.cancelSubscription('user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when subscription is not active', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        status: SubscriptionStatus.CANCELLED,
      });

      await expect(service.cancelSubscription('user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should cancel via LS API for regular subscriptions', async () => {
      prisma.subscription.findUnique
        .mockResolvedValueOnce({
          id: 'sub-1',
          userId: 'user-1',
          status: SubscriptionStatus.ACTIVE,
          lemonSqueezySubscriptionId: '12345',
          planSlug: 'pro',
          currentPeriodEnd: new Date(),
        })
        .mockResolvedValueOnce({
          email: 'test@example.com',
          name: 'Test',
        });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });
      lemonSqueezyService.cancelSubscription.mockResolvedValue(true);

      const result = await service.cancelSubscription('user-1');

      expect(lemonSqueezyService.cancelSubscription).toHaveBeenCalledWith(
        '12345',
      );
      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: SubscriptionStatus.CANCELLED,
          }),
        }),
      );
      expect(result.message).toContain('cancelled');
    });

    it('should skip LS API call for admin-managed subscriptions', async () => {
      prisma.subscription.findUnique.mockResolvedValueOnce({
        id: 'sub-1',
        userId: 'user-1',
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: 'admin-manual-1',
        planSlug: 'pro',
        currentPeriodEnd: new Date(),
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.cancelSubscription('user-1');

      expect(lemonSqueezyService.cancelSubscription).not.toHaveBeenCalled();
    });

    it('should skip LS API call for enterprise subscriptions', async () => {
      prisma.subscription.findUnique.mockResolvedValueOnce({
        id: 'sub-1',
        userId: 'user-1',
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: 'ent_abc',
        planSlug: 'pro',
        currentPeriodEnd: new Date(),
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.cancelSubscription('user-1');

      expect(lemonSqueezyService.cancelSubscription).not.toHaveBeenCalled();
    });
  });

  // ─── handleLemonSqueezyWebhook ─────────────────────────────────────────────

  describe('handleLemonSqueezyWebhook', () => {
    it('should handle subscription_created event', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
      prisma.subscription.upsert.mockResolvedValue({});
      creditsService.addCredits.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: {
          id: 'ls-sub-1',
          attributes: {
            customer_id: 'cust-1',
            order_id: 'ord-1',
            status: 'active',
            renews_at: null,
          },
        },
        meta: { custom_data: { user_id: 'user-1', plan_slug: 'pro' } },
      });

      expect(prisma.subscription.upsert).toHaveBeenCalled();
      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'user-1',
        expect.any(Number),
        CreditTransactionType.SUBSCRIPTION_GRANT,
        expect.any(String),
      );
      // Admin "New Subscriber" email is deferred to first paid invoice —
      // subscription_created alone (LS can set status=active before money
      // actually settles) must NOT fire it.
      expect(
        mailService.sendAdminNewSubscriptionEmail,
      ).not.toHaveBeenCalled();
    });

    it('should cancel previous LS subscription on parallel-checkout upgrade', async () => {
      // User already has an active Pro LS subscription; a new
      // subscription_created webhook arrives for Pro+ with a different LS ID
      // — the old one is still alive in Lemon Squeezy and must be cancelled
      // or the customer is billed for both on the next renewal.
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro-plus',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-row-1',
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: 'ls-sub-old',
      });
      prisma.subscription.upsert.mockResolvedValue({});
      creditsService.addCredits.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });
      lemonSqueezyService.cancelSubscription.mockResolvedValue(true);

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: {
          id: 'ls-sub-new',
          attributes: {
            customer_id: 'cust-1',
            order_id: 'ord-2',
            status: 'active',
          },
        },
        meta: {
          custom_data: { user_id: 'user-1', plan_slug: 'pro-plus' },
        },
      });

      expect(lemonSqueezyService.cancelSubscription).toHaveBeenCalledWith(
        'ls-sub-old',
      );
      expect(prisma.subscription.upsert).toHaveBeenCalled();
      // Admin "New Subscriber" email must NOT fire on upgrades.
      expect(
        mailService.sendAdminNewSubscriptionEmail,
      ).not.toHaveBeenCalled();
      // User-facing activation email still fires.
      expect(
        mailService.sendSubscriptionActivatedEmail,
      ).toHaveBeenCalled();
    });

    it('should not cancel previous LS subscription when IDs match (re-delivered webhook)', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-row-1',
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: 'ls-sub-1',
      });
      prisma.subscription.upsert.mockResolvedValue({});
      creditsService.addCredits.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: {
          id: 'ls-sub-1',
          attributes: {
            customer_id: 'cust-1',
            order_id: 'ord-1',
            status: 'active',
          },
        },
        meta: { custom_data: { user_id: 'user-1', plan_slug: 'pro' } },
      });

      expect(lemonSqueezyService.cancelSubscription).not.toHaveBeenCalled();
    });

    it('should not call LS cancel for internally managed previous subscriptions', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro-plus',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-row-1',
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: 'admin-grant-123',
      });
      prisma.subscription.upsert.mockResolvedValue({});
      creditsService.addCredits.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: {
          id: 'ls-sub-new',
          attributes: {
            customer_id: 'cust-1',
            order_id: 'ord-2',
            status: 'active',
          },
        },
        meta: {
          custom_data: { user_id: 'user-1', plan_slug: 'pro-plus' },
        },
      });

      expect(lemonSqueezyService.cancelSubscription).not.toHaveBeenCalled();
    });

    it('should not grant credits when subscription status is not active', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
      prisma.subscription.upsert.mockResolvedValue({});

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: {
          id: 'ls-sub-1',
          attributes: {
            customer_id: 'cust-1',
            order_id: 'ord-1',
            status: 'paused',
          },
        },
        meta: { custom_data: { user_id: 'user-1', plan_slug: 'pro' } },
      });

      expect(creditsService.addCredits).not.toHaveBeenCalled();
    });

    it('should skip subscription_created when no userId in custom_data', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: '',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: { id: 'ls-sub-1', attributes: {} },
        meta: {},
      });

      expect(prisma.subscription.upsert).not.toHaveBeenCalled();
    });

    it('should skip subscription_created for unknown plan slug', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'nonexistent',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_created',
        data: { id: 'ls-sub-1', attributes: {} },
        meta: { custom_data: { user_id: 'user-1' } },
      });

      expect(prisma.subscription.upsert).not.toHaveBeenCalled();
    });

    it('should handle subscription_updated for existing subscription', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        status: SubscriptionStatus.ACTIVE,
        creditsPerPeriod: 1430000,
        billingCycle: BillingCycle.MONTHLY,
        currentPeriodEnd: new Date(),
        cancelledAt: null,
      });
      prisma.subscription.update.mockResolvedValue({});

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_updated',
        data: {
          id: 'ls-sub-1',
          attributes: {
            status: 'active',
            renews_at: '2026-05-01T00:00:00Z',
            variant_id: '',
          },
        },
        meta: {},
      });

      expect(prisma.subscription.update).toHaveBeenCalled();
    });

    it('should handle subscription_updated falling through to created when not found', async () => {
      prisma.subscription.findFirst.mockResolvedValue(null);
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
      prisma.subscription.upsert.mockResolvedValue({});
      creditsService.addCredits.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_updated',
        data: {
          id: 'ls-sub-1',
          attributes: {
            customer_id: 'cust-1',
            order_id: 'ord-1',
            status: 'active',
          },
        },
        meta: { custom_data: { user_id: 'user-1', plan_slug: 'pro' } },
      });

      // Should fall through to handleSubscriptionCreated
      expect(prisma.subscription.upsert).toHaveBeenCalled();
    });

    it('should handle subscription_payment_success and reset credits', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        billingCycle: BillingCycle.MONTHLY,
        creditsPerPeriod: 1430000,
        user: { email: 'test@example.com', name: 'Test' },
      });
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue({});

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_success',
        data: {
          id: 'inv-1',
          attributes: { subscription_id: 'ls-sub-1' },
        },
        meta: {},
      });

      expect(creditsService.resetCredits).toHaveBeenCalledWith(
        'user-1',
        1430000,
      );
      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: SubscriptionStatus.ACTIVE,
          }),
        }),
      );
    });

    it('should send admin "New Subscriber" email on initial paid invoice', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        billingCycle: BillingCycle.MONTHLY,
        creditsPerPeriod: 1430000,
        user: { email: 'test@example.com', name: 'Test' },
      });
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue({});

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_success',
        data: {
          id: 'inv-1',
          attributes: {
            subscription_id: 'ls-sub-1',
            status: 'paid',
            billing_reason: 'initial',
          },
        },
        meta: {},
      });

      expect(mailService.sendAdminNewSubscriptionEmail).toHaveBeenCalledWith(
        { name: 'Test', email: 'test@example.com' },
        expect.any(String),
        1430000,
      );
      expect(mailService.sendSubscriptionRenewedEmail).not.toHaveBeenCalled();
    });

    it('should send renewal email (not admin email) on renewal paid invoice', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        billingCycle: BillingCycle.MONTHLY,
        creditsPerPeriod: 1430000,
        user: { email: 'test@example.com', name: 'Test' },
      });
      prisma.subscription.update.mockResolvedValue({});
      creditsService.resetCredits.mockResolvedValue({});

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_success',
        data: {
          id: 'inv-1',
          attributes: {
            subscription_id: 'ls-sub-1',
            status: 'paid',
            billing_reason: 'renewal',
          },
        },
        meta: {},
      });

      expect(mailService.sendSubscriptionRenewedEmail).toHaveBeenCalled();
      expect(
        mailService.sendAdminNewSubscriptionEmail,
      ).not.toHaveBeenCalled();
    });

    it('should skip subscription_payment_success when invoice status is not paid', async () => {
      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_success',
        data: {
          id: 'inv-1',
          attributes: {
            subscription_id: 'ls-sub-1',
            status: 'pending',
            billing_reason: 'initial',
          },
        },
        meta: {},
      });

      expect(prisma.subscription.findFirst).not.toHaveBeenCalled();
      expect(creditsService.resetCredits).not.toHaveBeenCalled();
      expect(
        mailService.sendAdminNewSubscriptionEmail,
      ).not.toHaveBeenCalled();
    });

    it('should handle subscription_payment_success when no subscription found', async () => {
      prisma.subscription.findFirst.mockResolvedValue(null);

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_success',
        data: { attributes: { subscription_id: 'ls-sub-nonexistent' } },
        meta: {},
      });

      expect(creditsService.resetCredits).not.toHaveBeenCalled();
    });

    it('should handle subscription_payment_failed and mark PAST_DUE', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
      });
      prisma.subscription.update.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_payment_failed',
        data: {
          id: 'inv-1',
          attributes: { subscription_id: 'ls-sub-1' },
        },
        meta: {},
      });

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: SubscriptionStatus.PAST_DUE },
        }),
      );
    });

    it('should handle subscription_expired', async () => {
      prisma.subscription.findFirst.mockResolvedValue({
        id: 'sub-1',
        userId: 'user-1',
        planSlug: 'pro',
        user: { email: 'test@example.com', name: 'Test' },
      });
      prisma.subscription.update.mockResolvedValue({});

      await service.handleLemonSqueezyWebhook({
        eventName: 'subscription_expired',
        data: { id: 'ls-sub-1' },
        meta: {},
      });

      expect(prisma.subscription.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: SubscriptionStatus.EXPIRED },
        }),
      );
    });

    it('should handle order_created for top-up purchases', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: '',
        billing: 'monthly',
        isTopUp: true,
        topUpSlug: 'topup-small',
      });
      creditsService.addCredits.mockResolvedValue({});
      prisma.user.findUnique.mockResolvedValue({
        email: 'test@example.com',
        name: 'Test',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'order_created',
        data: {
          id: 'ord-1',
          attributes: { status: 'paid' },
        },
        meta: {
          custom_data: {
            user_id: 'user-1',
            is_top_up: 'true',
            top_up_slug: 'topup-small',
          },
        },
      });

      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'user-1',
        250_000,
        CreditTransactionType.TOP_UP,
        expect.any(String),
      );
    });

    it('should skip order_created when not a top-up', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'order_created',
        data: { id: 'ord-1', attributes: { status: 'paid' } },
        meta: {},
      });

      expect(creditsService.addCredits).not.toHaveBeenCalled();
    });

    it('should skip order_created top-up when order is not paid', async () => {
      lemonSqueezyService.extractCustomData.mockReturnValue({
        userId: 'user-1',
        planSlug: '',
        billing: 'monthly',
        isTopUp: true,
        topUpSlug: 'topup-small',
      });

      await service.handleLemonSqueezyWebhook({
        eventName: 'order_created',
        data: {
          id: 'ord-1',
          attributes: { status: 'pending' },
        },
        meta: {
          custom_data: {
            user_id: 'user-1',
            is_top_up: 'true',
            top_up_slug: 'topup-small',
          },
        },
      });

      expect(creditsService.addCredits).not.toHaveBeenCalled();
    });

    it('should handle unknown event names gracefully', async () => {
      await expect(
        service.handleLemonSqueezyWebhook({
          eventName: 'some_unknown_event',
          data: {},
          meta: {},
        }),
      ).resolves.toBeUndefined();
    });
  });
});
