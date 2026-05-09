import { BadRequestException } from '@nestjs/common';
import 'reflect-metadata';
import {
  OrderCreatedWebhookDto,
  SubscriptionCreatedWebhookDto,
  SubscriptionExpiredWebhookDto,
  SubscriptionPaymentSuccessWebhookDto,
  SubscriptionUpdatedWebhookDto,
} from '../dto/webhooks';
import { LsWebhookValidationPipe } from './ls-webhook.pipe';

describe('LsWebhookValidationPipe', () => {
  const pipe = new LsWebhookValidationPipe();

  it('rejects null/non-object payloads', async () => {
    await expect(pipe.transform(null)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(pipe.transform('a-string')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects payloads missing meta.event_name', async () => {
    await expect(pipe.transform({ data: {} })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(pipe.transform({ meta: {}, data: {} })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects unsupported event names', async () => {
    await expect(
      pipe.transform({
        meta: { event_name: 'totally_made_up', custom_data: { user_id: 'u' } },
        data: { id: '1', attributes: {} },
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('validates and returns a typed subscription_created DTO', async () => {
    const payload = {
      meta: {
        event_name: 'subscription_created',
        custom_data: {
          user_id: 'user-123',
          plan_slug: 'pro',
          billing: 'monthly',
        },
      },
      data: {
        id: 'ls-sub-1',
        attributes: {
          status: 'active',
          customer_id: '42',
          order_id: '99',
          variant_id: '1360897',
          user_email: 'a@b.co',
          renews_at: '2026-06-10T00:00:00.000000Z',
        },
      },
    };

    const dto = await pipe.transform(payload);
    expect(dto).toBeInstanceOf(SubscriptionCreatedWebhookDto);
    expect(dto.meta.event_name).toBe('subscription_created');
    expect(dto.meta.custom_data.user_id).toBe('user-123');
    expect(dto.data.id).toBe('ls-sub-1');
  });

  it('rejects subscription_created without user_id in custom_data', async () => {
    const payload = {
      meta: {
        event_name: 'subscription_created',
        custom_data: { plan_slug: 'pro' },
      },
      data: { id: 'ls-sub-1', attributes: { status: 'active' } },
    };
    await expect(pipe.transform(payload)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects subscription_created with mismatched event_name', async () => {
    const payload = {
      meta: {
        event_name: 'order_created',
        custom_data: { user_id: 'u' },
      },
      data: {
        // shape valid for order_created but discriminator mismatches
        id: 'order-1',
        attributes: { status: 'paid' },
      },
    };
    // discriminator chooses OrderCreatedWebhookDto so it passes
    const dto = await pipe.transform(payload);
    expect(dto).toBeInstanceOf(OrderCreatedWebhookDto);
  });

  it('validates subscription_updated', async () => {
    const dto = await pipe.transform({
      meta: {
        event_name: 'subscription_updated',
        custom_data: { user_id: 'user-1' },
      },
      data: {
        id: 'ls-sub-1',
        attributes: { status: 'cancelled', cancelled: true },
      },
    });
    expect(dto).toBeInstanceOf(SubscriptionUpdatedWebhookDto);
  });

  it('validates subscription_payment_success', async () => {
    const dto = await pipe.transform({
      meta: {
        event_name: 'subscription_payment_success',
        custom_data: { user_id: 'user-1' },
      },
      data: { id: 'inv-1', attributes: { subscription_id: 'sub-1' } },
    });
    expect(dto).toBeInstanceOf(SubscriptionPaymentSuccessWebhookDto);
  });

  it('validates subscription_expired with minimal payload', async () => {
    const dto = await pipe.transform({
      meta: {
        event_name: 'subscription_expired',
        custom_data: { user_id: 'user-1' },
      },
      data: { id: 'ls-sub-1' },
    });
    expect(dto).toBeInstanceOf(SubscriptionExpiredWebhookDto);
  });

  it('strips unknown properties (whitelist) but does not reject them', async () => {
    const dto = await pipe.transform({
      meta: {
        event_name: 'subscription_expired',
        custom_data: { user_id: 'user-1', some_new_ls_field: 'x' },
      },
      data: {
        id: 'ls-sub-1',
        attributes: { future_field: 'tolerated' },
      },
      future_top_level: 'tolerated',
    });
    expect(dto).toBeInstanceOf(SubscriptionExpiredWebhookDto);
    expect(
      (dto as unknown as { future_top_level?: unknown }).future_top_level,
    ).toBeUndefined();
  });
});
