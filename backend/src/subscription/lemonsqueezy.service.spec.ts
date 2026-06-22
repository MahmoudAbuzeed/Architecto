import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { LemonSqueezyService } from './lemonsqueezy.service';
import axios from 'axios';
import * as crypto from 'crypto';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('LemonSqueezyService', () => {
  let service: LemonSqueezyService;
  let configService: Record<string, any>;

  beforeEach(async () => {
    configService = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LemonSqueezyService,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<LemonSqueezyService>(LemonSqueezyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── createCheckout ────────────────────────────────────────────────────────

  describe('createCheckout', () => {
    it('should create a checkout and return URL and ID', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LEMONSQUEEZY_API_KEY') return 'test-api-key';
        return '';
      });

      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            id: 'checkout-123',
            attributes: {
              url: 'https://checkout.lemonsqueezy.com/checkout/123',
            },
          },
        },
      });

      const result = await service.createCheckout({
        storeId: 'store-1',
        variantId: 'variant-1',
        userId: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        redirectUrl: 'http://localhost:5173/callback',
        planSlug: 'pro',
        billing: 'monthly',
        isTopUp: false,
      });

      expect(result.checkoutId).toBe('checkout-123');
      expect(result.url).toBe('https://checkout.lemonsqueezy.com/checkout/123');
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://api.lemonsqueezy.com/v1/checkouts',
        expect.objectContaining({
          data: expect.objectContaining({
            type: 'checkouts',
            attributes: expect.objectContaining({
              checkout_data: expect.objectContaining({
                email: 'test@example.com',
                name: 'Test User',
                custom: expect.objectContaining({
                  user_id: 'user-1',
                  plan_slug: 'pro',
                  billing: 'monthly',
                  is_top_up: 'false',
                }),
              }),
            }),
          }),
        }),
        expect.any(Object),
      );
    });

    it('should include top_up_slug in custom data when provided', async () => {
      configService.get.mockReturnValue('test-api-key');

      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            id: 'checkout-456',
            attributes: {
              url: 'https://checkout.lemonsqueezy.com/checkout/456',
            },
          },
        },
      });

      await service.createCheckout({
        storeId: 'store-1',
        variantId: 'variant-1',
        userId: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        redirectUrl: 'http://localhost:5173/callback',
        isTopUp: true,
        topUpSlug: 'topup-small',
      });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          data: expect.objectContaining({
            attributes: expect.objectContaining({
              checkout_data: expect.objectContaining({
                custom: expect.objectContaining({
                  is_top_up: 'true',
                  top_up_slug: 'topup-small',
                }),
              }),
            }),
          }),
        }),
        expect.any(Object),
      );
    });

    it('should default plan_slug to "none" and billing to "monthly" when not provided', async () => {
      configService.get.mockReturnValue('test-api-key');

      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            id: 'checkout-789',
            attributes: { url: 'https://example.com' },
          },
        },
      });

      await service.createCheckout({
        storeId: 'store-1',
        variantId: 'variant-1',
        userId: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        redirectUrl: 'http://localhost:5173/callback',
      });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          data: expect.objectContaining({
            attributes: expect.objectContaining({
              checkout_data: expect.objectContaining({
                custom: expect.objectContaining({
                  plan_slug: 'none',
                  billing: 'monthly',
                }),
              }),
            }),
          }),
        }),
        expect.any(Object),
      );
    });

    it('should propagate errors from axios', async () => {
      configService.get.mockReturnValue('test-api-key');
      mockedAxios.post.mockRejectedValue(new Error('Network error'));

      await expect(
        service.createCheckout({
          storeId: 'store-1',
          variantId: 'variant-1',
          userId: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          redirectUrl: 'http://localhost:5173/callback',
        }),
      ).rejects.toThrow('Network error');
    });

    it('should include correct authorization headers', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LEMONSQUEEZY_API_KEY') return 'my-secret-key';
        return '';
      });

      mockedAxios.post.mockResolvedValue({
        data: { data: { id: '1', attributes: { url: 'https://example.com' } } },
      });

      await service.createCheckout({
        storeId: 'store-1',
        variantId: 'variant-1',
        userId: 'user-1',
        email: 'test@example.com',
        name: 'Test',
        redirectUrl: 'http://localhost:5173',
      });

      const callHeaders = mockedAxios.post.mock.calls[0][2]!.headers;
      expect(callHeaders).toHaveProperty('Authorization');
      expect(callHeaders).toHaveProperty('Accept', 'application/vnd.api+json');
      expect(callHeaders).toHaveProperty(
        'Content-Type',
        'application/vnd.api+json',
      );
    });
  });

  // ─── getSubscription ───────────────────────────────────────────────────────

  describe('getSubscription', () => {
    it('should return subscription attributes on success', async () => {
      configService.get.mockReturnValue('test-api-key');
      mockedAxios.get.mockResolvedValue({
        data: {
          data: {
            attributes: {
              status: 'active',
              renews_at: '2026-05-01T00:00:00Z',
            },
          },
        },
      });

      const result = await service.getSubscription('ls-sub-123');

      expect(result).toEqual({
        status: 'active',
        renews_at: '2026-05-01T00:00:00Z',
      });
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://api.lemonsqueezy.com/v1/subscriptions/ls-sub-123',
        expect.any(Object),
      );
    });

    it('should return null on API error', async () => {
      configService.get.mockReturnValue('test-api-key');
      mockedAxios.get.mockRejectedValue(new Error('Not found'));

      const result = await service.getSubscription('ls-sub-nonexistent');

      expect(result).toBeNull();
    });

    it('should return null when response has no attributes', async () => {
      configService.get.mockReturnValue('test-api-key');
      mockedAxios.get.mockResolvedValue({
        data: { data: {} },
      });

      const result = await service.getSubscription('ls-sub-123');

      expect(result).toBeNull();
    });
  });

  // ─── cancelSubscription ────────────────────────────────────────────────────

  describe('cancelSubscription', () => {
    it('should return true on successful cancellation', async () => {
      configService.get.mockReturnValue('test-api-key');
      mockedAxios.delete.mockResolvedValue({ data: {} });

      const result = await service.cancelSubscription('ls-sub-123');

      expect(result).toBe(true);
      expect(mockedAxios.delete).toHaveBeenCalledWith(
        'https://api.lemonsqueezy.com/v1/subscriptions/ls-sub-123',
        expect.any(Object),
      );
    });

    it('should return false on API error', async () => {
      configService.get.mockReturnValue('test-api-key');
      mockedAxios.delete.mockRejectedValue(new Error('Server error'));

      const result = await service.cancelSubscription('ls-sub-123');

      expect(result).toBe(false);
    });
  });

  // ─── verifyWebhookSignature ────────────────────────────────────────────────

  describe('verifyWebhookSignature', () => {
    it('should return false when webhook secret is not set', () => {
      configService.get.mockReturnValue('');

      const result = service.verifyWebhookSignature('body', {
        'x-signature': 'some-sig',
      });

      expect(result).toBe(false);
    });

    it('should return true for valid signature', () => {
      const secret = 'my-webhook-secret';
      configService.get.mockImplementation((key: string) => {
        if (key === 'LEMONSQUEEZY_WEBHOOK_SECRET') return secret;
        return '';
      });

      const body = '{"test": "data"}';
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');

      const result = service.verifyWebhookSignature(body, {
        'x-signature': expectedSignature,
      });

      expect(result).toBe(true);
    });

    it('should return false for invalid signature', () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'LEMONSQUEEZY_WEBHOOK_SECRET') return 'my-secret';
        return '';
      });

      const result = service.verifyWebhookSignature('body', {
        'x-signature': 'invalid-signature',
      });

      expect(result).toBe(false);
    });

    it('should accept Buffer as rawBody', () => {
      const secret = 'my-webhook-secret';
      configService.get.mockImplementation((key: string) => {
        if (key === 'LEMONSQUEEZY_WEBHOOK_SECRET') return secret;
        return '';
      });

      const body = Buffer.from('{"test": "data"}');
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');

      const result = service.verifyWebhookSignature(body, {
        'x-signature': expectedSignature,
      });

      expect(result).toBe(true);
    });
  });

  // ─── parseLsEvent (LS-shaped parser) ───────────────────────────────────────

  describe('parseLsEvent', () => {
    it('should parse a valid webhook body', () => {
      const body = {
        meta: {
          event_name: 'subscription_created',
          custom_data: { user_id: 'user-1' },
        },
        data: {
          id: '123',
          attributes: { status: 'active' },
        },
      };

      const result = service.parseLsEvent(body);

      expect(result.eventName).toBe('subscription_created');
      expect(result.data).toEqual(body.data);
      expect(result.meta).toEqual(body.meta);
    });

    it('should return defaults for missing fields', () => {
      const result = service.parseLsEvent({});

      expect(result.eventName).toBe('');
      expect(result.data).toEqual({});
      expect(result.meta).toEqual({});
    });
  });

  // ─── parseWebhookEvent (normalized) ────────────────────────────────────────

  describe('parseWebhookEvent', () => {
    it('maps subscription_created to subscription_activated', () => {
      const result = service.parseWebhookEvent({
        meta: {
          event_name: 'subscription_created',
          custom_data: { user_id: 'user-1', plan_slug: 'pro' },
        },
        data: { id: '123', attributes: { status: 'active' } },
      });

      expect(result.type).toBe('subscription_activated');
      expect(result.provider).toBe('LEMON_SQUEEZY');
      expect(result.userId).toBe('user-1');
      expect(result.providerSubscriptionId).toBe('123');
    });

    it('returns unhandled for unknown events', () => {
      const result = service.parseWebhookEvent({
        meta: { event_name: 'mystery' },
        data: {},
      });
      expect(result.type).toBe('unhandled');
    });
  });

  // ─── extractCustomData ─────────────────────────────────────────────────────

  describe('extractCustomData', () => {
    it('should extract all custom data fields', () => {
      const meta = {
        custom_data: {
          user_id: 'user-123',
          plan_slug: 'pro',
          billing: 'annual',
          is_top_up: 'true',
          top_up_slug: 'topup-small',
        },
      };

      const result = service.extractCustomData(meta);

      expect(result).toEqual({
        userId: 'user-123',
        planSlug: 'pro',
        billing: 'annual',
        isTopUp: true,
        topUpSlug: 'topup-small',
      });
    });

    it('should return defaults for missing custom_data', () => {
      const result = service.extractCustomData({});

      expect(result).toEqual({
        userId: '',
        planSlug: '',
        billing: 'monthly',
        isTopUp: false,
        topUpSlug: '',
      });
    });

    it('should default billing to monthly when not annual', () => {
      const meta = {
        custom_data: {
          user_id: 'user-1',
          billing: 'monthly',
        },
      };

      const result = service.extractCustomData(meta);

      expect(result.billing).toBe('monthly');
    });

    it('should treat is_top_up as false unless exactly "true"', () => {
      const meta = {
        custom_data: {
          is_top_up: 'false',
        },
      };

      const result = service.extractCustomData(meta);

      expect(result.isTopUp).toBe(false);
    });

    it('should handle null meta gracefully', () => {
      const result = service.extractCustomData(null as any);

      expect(result.userId).toBe('');
      expect(result.isTopUp).toBe(false);
    });
  });
});
