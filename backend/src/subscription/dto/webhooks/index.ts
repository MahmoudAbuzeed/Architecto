import { OrderCreatedWebhookDto } from './order-created.dto';
import { SubscriptionCreatedWebhookDto } from './subscription-created.dto';
import { SubscriptionExpiredWebhookDto } from './subscription-expired.dto';
import { SubscriptionPaymentFailedWebhookDto } from './subscription-payment-failed.dto';
import { SubscriptionPaymentSuccessWebhookDto } from './subscription-payment-success.dto';
import { SubscriptionUpdatedWebhookDto } from './subscription-updated.dto';

export * from './base.dto';
export * from './order-created.dto';
export * from './subscription-created.dto';
export * from './subscription-expired.dto';
export * from './subscription-payment-failed.dto';
export * from './subscription-payment-success.dto';
export * from './subscription-updated.dto';

/**
 * Maps the LemonSqueezy `meta.event_name` discriminator to the DTO class
 * that should validate the payload. The pipe uses this map to pick a class
 * before running class-validator.
 */
export const EVENT_DTO_MAP = {
  subscription_created: SubscriptionCreatedWebhookDto,
  subscription_updated: SubscriptionUpdatedWebhookDto,
  subscription_payment_success: SubscriptionPaymentSuccessWebhookDto,
  subscription_payment_failed: SubscriptionPaymentFailedWebhookDto,
  subscription_expired: SubscriptionExpiredWebhookDto,
  order_created: OrderCreatedWebhookDto,
} as const;

export type LsEventName = keyof typeof EVENT_DTO_MAP;

export type LsWebhookDto =
  | SubscriptionCreatedWebhookDto
  | SubscriptionUpdatedWebhookDto
  | SubscriptionPaymentSuccessWebhookDto
  | SubscriptionPaymentFailedWebhookDto
  | SubscriptionExpiredWebhookDto
  | OrderCreatedWebhookDto;
