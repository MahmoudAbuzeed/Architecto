import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import axios from 'axios';

export interface LsCheckoutParams {
  storeId: string;
  variantId: string;
  userId: string;
  email: string;
  name: string;
  redirectUrl: string;
  planSlug?: string;
  billing?: 'monthly' | 'annual';
  isTopUp?: boolean;
  topUpSlug?: string;
}

export interface LsCheckoutResult {
  checkoutId: string;
  url: string;
}

import type { LsWebhookData, LsWebhookMeta } from './types/ls-webhook-payload';

export interface LsWebhookEvent {
  eventName: string;

  data: LsWebhookData;

  meta: LsWebhookMeta;
}

@Injectable()
export class LemonSqueezyService {
  private readonly logger = new Logger(LemonSqueezyService.name);
  private readonly apiBase = 'https://api.lemonsqueezy.com/v1';

  constructor(private configService: ConfigService) {}

  private get apiKey(): string {
    return this.configService.get<string>('LEMONSQUEEZY_API_KEY', '');
  }

  private get webhookSecret(): string {
    return (
      this.configService.get<string>('LEMONSQUEEZY_WEBHOOK_SECRET', '') ?? ''
    ).trim();
  }

  private get headers() {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      Accept: 'application/vnd.api+json',
      'Content-Type': 'application/vnd.api+json',
    };
  }

  /**
   * Create a Lemon Squeezy checkout and return the unique URL.
   * Custom data (user_id, plan_slug, etc.) is passed via checkout_data.custom
   * so it's available in webhook events as meta.custom_data.
   */
  async createCheckout(params: LsCheckoutParams): Promise<LsCheckoutResult> {
    const payload = {
      data: {
        type: 'checkouts',
        attributes: {
          checkout_data: {
            email: params.email,
            name: params.name,
            custom: {
              user_id: params.userId,
              plan_slug: params.planSlug ?? 'none',
              billing: params.billing ?? 'monthly',
              is_top_up: params.isTopUp ? 'true' : 'false',
              ...(params.topUpSlug ? { top_up_slug: params.topUpSlug } : {}),
            },
          },
          product_options: {
            redirect_url: params.redirectUrl,
            receipt_button_text: 'Go to your account',
            receipt_link_url: params.redirectUrl,
          },
          checkout_options: {
            embed: false,
          },
        },
        relationships: {
          store: {
            data: {
              type: 'stores',
              id: String(params.storeId),
            },
          },
          variant: {
            data: {
              type: 'variants',
              id: String(params.variantId),
            },
          },
        },
      },
    };

    const response = await axios.post<{
      data?: { id?: string; attributes?: { url?: string } };
    }>(`${this.apiBase}/checkouts`, payload, {
      headers: this.headers,
    });

    const url = response.data?.data?.attributes?.url ?? '';
    const checkoutId = response.data?.data?.id ?? '';

    this.logger.log(
      `Checkout created: id=${checkoutId} for user ${params.userId}`,
    );
    return { checkoutId, url };
  }

  /**
   * Fetch a Lemon Squeezy subscription by its LS subscription ID.
   */

  async getSubscription(
    lsSubscriptionId: string,
  ): Promise<Record<string, unknown> | null> {
    try {
      const response = await axios.get<{
        data?: { attributes?: Record<string, unknown> };
      }>(`${this.apiBase}/subscriptions/${lsSubscriptionId}`, {
        headers: this.headers,
      });
      return response.data?.data?.attributes ?? null;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to fetch subscription ${lsSubscriptionId}: ${message}`,
      );
      return null;
    }
  }

  /**
   * Cancel a subscription via the Lemon Squeezy API.
   * The subscription stays active until the end of the billing period.
   */
  async cancelSubscription(lsSubscriptionId: string): Promise<boolean> {
    try {
      await axios.delete(`${this.apiBase}/subscriptions/${lsSubscriptionId}`, {
        headers: this.headers,
      });
      this.logger.log(`Subscription ${lsSubscriptionId} cancelled via LS API`);
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to cancel subscription ${lsSubscriptionId}: ${message}`,
      );
      return false;
    }
  }

  /**
   * Change the variant (plan) of an existing subscription. Used for plan
   * upgrades/downgrades so we don't create a second concurrent subscription
   * — which would cause the customer to be billed twice on the next renewal.
   *
   * `invoice_immediately: true` charges the new plan price now instead of
   * waiting for the renewal date. `disable_prorations: true` charges the full
   * new-plan price (matching the existing credit-grant logic which assumes
   * the user paid full price for the new plan).
   */
  async updateSubscriptionVariant(
    lsSubscriptionId: string,
    variantId: string,
  ): Promise<void> {
    await axios.patch(
      `${this.apiBase}/subscriptions/${lsSubscriptionId}`,
      {
        data: {
          type: 'subscriptions',
          id: String(lsSubscriptionId),
          attributes: {
            variant_id: Number(variantId),
            invoice_immediately: true,
            disable_prorations: true,
          },
        },
      },
      { headers: this.headers },
    );
    this.logger.log(
      `Subscription ${lsSubscriptionId} variant changed to ${variantId}`,
    );
  }

  /**
   * Verify that a webhook request came from Lemon Squeezy.
   * LS signs the raw request body with HMAC-SHA256 using the webhook secret.
   * The signature is in the X-Signature header.
   */
  verifyWebhookSignature(rawBody: Buffer | string, signature: string): boolean {
    if (!this.webhookSecret) {
      this.logger.error(
        'LEMONSQUEEZY_WEBHOOK_SECRET is not set — rejecting webhook for security',
      );
      return false;
    }
    const digest = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');
    return digest === signature;
  }

  /**
   * Parse a webhook event body and return a structured event object.
   */

  parseWebhookEvent(body: {
    data?: LsWebhookData;
    meta?: LsWebhookMeta;
  }): LsWebhookEvent {
    return {
      eventName: String(body?.meta?.event_name ?? ''),
      data: body?.data ?? {},
      meta: body?.meta ?? {},
    };
  }

  /**
   * Extract custom data passed at checkout time from a webhook event.
   * Returns user_id, plan_slug, billing, is_top_up, top_up_slug.
   */

  extractCustomData(meta: LsWebhookMeta): {
    userId: string;
    planSlug: string;
    billing: 'monthly' | 'annual';
    isTopUp: boolean;
    topUpSlug: string;
  } {
    const custom = meta?.custom_data ?? {};
    const userId = typeof custom.user_id === 'string' ? custom.user_id : '';
    const planSlug =
      typeof custom.plan_slug === 'string' ? custom.plan_slug : '';
    const topUpSlug =
      typeof custom.top_up_slug === 'string' ? custom.top_up_slug : '';
    return {
      userId,
      planSlug,
      billing: custom.billing === 'annual' ? 'annual' : 'monthly',
      isTopUp: custom.is_top_up === 'true',
      topUpSlug,
    };
  }
}
