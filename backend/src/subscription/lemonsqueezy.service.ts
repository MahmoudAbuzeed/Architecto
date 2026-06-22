import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import axios from 'axios';
import {
  CheckoutParams,
  CheckoutResult,
  NormalizedSubscriptionEvent,
  PaymentProvider,
  PaymentProviderId,
  ProviderSubscriptionStatus,
  TopUpCheckoutParams,
} from './providers/payment-provider.interface';
import {
  getPlanBySlug,
  getPlanByProviderPriceId,
  getPlanPriceEnvKey,
  getTopUpBySlug,
} from './plans.config';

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
export class LemonSqueezyService implements PaymentProvider {
  private readonly logger = new Logger(LemonSqueezyService.name);
  private readonly apiBase = 'https://api.lemonsqueezy.com/v1';

  readonly id: PaymentProviderId = 'LEMON_SQUEEZY';
  readonly featureFlagKey = 'payment_lemonsqueezy';
  readonly supportsAutoRenew = true;
  readonly supportsPortal = true;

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

  // ─── PaymentProvider implementation ───────────────────────────────────────

  async createSubscriptionCheckout(
    params: CheckoutParams,
  ): Promise<CheckoutResult> {
    const plan = getPlanBySlug(params.planSlug);
    if (!plan || plan.price === 0) {
      throw new BadRequestException(`Invalid plan: ${params.planSlug}`);
    }
    const envKey = getPlanPriceEnvKey(plan, this.id, params.billing);
    const variantId = envKey
      ? this.configService.get<string>(envKey, '')
      : '';
    if (!variantId) {
      throw new BadRequestException(
        `Lemon Squeezy variant ID not configured for plan "${params.planSlug}" (${params.billing}). Set ${envKey} in environment.`,
      );
    }
    const storeId = this.requireStoreId();
    return this.createCheckout({
      storeId,
      variantId,
      userId: params.userId,
      email: params.email,
      name: params.name,
      redirectUrl: params.redirectUrl,
      planSlug: params.planSlug,
      billing: params.billing,
      isTopUp: false,
    });
  }

  async createTopUpCheckout(
    params: TopUpCheckoutParams,
  ): Promise<CheckoutResult> {
    const topUp = getTopUpBySlug(params.topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${params.topUpSlug}`);
    }
    const envKey = topUp.providerKeys?.[this.id]?.oneTimeEnvKey;
    const variantId = envKey
      ? this.configService.get<string>(envKey, '')
      : '';
    if (!variantId) {
      throw new BadRequestException(
        `Lemon Squeezy variant ID not configured for top-up "${params.topUpSlug}". Set ${envKey} in environment.`,
      );
    }
    const storeId = this.requireStoreId();
    return this.createCheckout({
      storeId,
      variantId,
      userId: params.userId,
      email: params.email,
      name: params.name,
      redirectUrl: params.redirectUrl,
      isTopUp: true,
      topUpSlug: params.topUpSlug,
    });
  }

  private requireStoreId(): string {
    const storeId = this.configService.get<string>('LEMONSQUEEZY_STORE_ID', '');
    if (!storeId) {
      throw new BadRequestException('LEMONSQUEEZY_STORE_ID is not configured.');
    }
    return storeId;
  }

  async changePlan(
    providerSubscriptionId: string,
    planSlug: string,
    billing: 'monthly' | 'annual',
  ): Promise<boolean> {
    const plan = getPlanBySlug(planSlug);
    if (!plan) return false;
    const envKey = getPlanPriceEnvKey(plan, this.id, billing);
    const variantId = envKey
      ? this.configService.get<string>(envKey, '')
      : '';
    if (!variantId) return false;
    await this.updateSubscriptionVariant(providerSubscriptionId, variantId);
    return true;
  }

  verifyWebhookSignature(
    rawBody: Buffer | string,
    headers: Record<string, string | undefined>,
  ): boolean {
    const signature = headers['x-signature'] ?? headers['X-Signature'] ?? '';
    return this.verifyHmac(rawBody, signature);
  }

  /**
   * Map a Lemon Squeezy webhook into the provider-neutral event shape.
   */
  parseWebhookEvent(body: unknown): NormalizedSubscriptionEvent {
    const ls = this.parseLsEvent(
      (body ?? {}) as { data?: LsWebhookData; meta?: LsWebhookMeta },
    );
    const attrs = ls.data?.attributes ?? {};
    const custom = this.extractCustomData(ls.meta);
    const providerSubscriptionId = String(ls.data?.id ?? '');

    const base = {
      provider: this.id,
      userId: custom.userId || undefined,
      planSlug: custom.planSlug || undefined,
      billing: custom.billing,
      raw: body,
    };

    switch (ls.eventName) {
      case 'subscription_created':
        return {
          ...base,
          type: 'subscription_activated',
          providerSubscriptionId,
          providerCustomerId: String(attrs.customer_id ?? ''),
          providerOrderId: String(attrs.order_id ?? ''),
          status: String(attrs.status ?? ''),
          currentPeriodEnd: attrs.renews_at
            ? new Date(attrs.renews_at)
            : null,
        };
      case 'subscription_payment_success': {
        const invoiceStatus = String(attrs.status ?? '').toLowerCase();
        // Only confirmed-paid invoices move money.
        if (invoiceStatus && invoiceStatus !== 'paid') {
          return { ...base, type: 'unhandled' };
        }
        return {
          ...base,
          type: 'subscription_renewed',
          providerSubscriptionId: String(
            attrs.subscription_id ?? ls.data?.id ?? '',
          ),
          isInitialPayment:
            String(attrs.billing_reason ?? '').toLowerCase() === 'initial',
        };
      }
      case 'subscription_payment_failed':
        return {
          ...base,
          type: 'subscription_payment_failed',
          providerSubscriptionId: String(
            attrs.subscription_id ?? ls.data?.id ?? '',
          ),
        };
      case 'subscription_updated': {
        // Resolve a plan change from the variant id, if present.
        let planSlug = custom.planSlug || undefined;
        let billing = custom.billing;
        const variantId = String(attrs.variant_id ?? '');
        if (variantId) {
          const match = getPlanByProviderPriceId(this.id, variantId, (k) =>
            this.configService.get<string>(k),
          );
          if (match) {
            planSlug = match.plan.slug;
            billing = match.billing;
          }
        }
        return {
          ...base,
          type: 'subscription_updated',
          providerSubscriptionId,
          planSlug,
          billing,
          status: String(attrs.status ?? ''),
          currentPeriodEnd: attrs.renews_at
            ? new Date(attrs.renews_at)
            : attrs.ends_at
              ? new Date(attrs.ends_at)
              : null,
        };
      }
      case 'subscription_expired':
        return {
          ...base,
          type: 'subscription_expired',
          providerSubscriptionId,
        };
      case 'order_created':
        if (!custom.isTopUp) return { ...base, type: 'unhandled' };
        if (String(attrs.status ?? '') !== 'paid') {
          return { ...base, type: 'unhandled' };
        }
        return {
          ...base,
          type: 'topup_paid',
          topUpSlug: custom.topUpSlug || undefined,
          providerOrderId: providerSubscriptionId,
        };
      default:
        return { ...base, type: 'unhandled' };
    }
  }

  async getInvoicePortalUrl(): Promise<string | null> {
    // Lemon Squeezy exposes a generic customer orders page.
    return 'https://app.lemonsqueezy.com/my-orders';
  }

  async fetchSubscriptionStatus(
    providerSubscriptionId: string,
  ): Promise<ProviderSubscriptionStatus | null> {
    const data = await this.getSubscription(providerSubscriptionId);
    if (!data) return null;
    return {
      status: String(data.status ?? ''),
      renewsAt: (data.renews_at as string | null) ?? null,
      endsAt: (data.ends_at as string | null) ?? null,
    };
  }

  // ─── Low-level Lemon Squeezy API ──────────────────────────────────────────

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
  private verifyHmac(rawBody: Buffer | string, signature: string): boolean {
    if (!this.webhookSecret) {
      this.logger.error(
        'LEMONSQUEEZY_WEBHOOK_SECRET is not set — rejecting webhook for security',
      );
      return false;
    }
    if (!signature) return false;
    const digest = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');
    return digest === signature;
  }

  /**
   * Parse a webhook event body into the LS-shaped structure.
   */

  parseLsEvent(body: {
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
