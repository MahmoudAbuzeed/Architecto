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
} from './payment-provider.interface';
import {
  getPlanBySlug,
  getPlanByProviderPriceId,
  getPlanPriceEnvKey,
  getTopUpBySlug,
} from '../plans.config';

/**
 * Paddle Billing (v2) integration.
 * Docs: https://developer.paddle.com/
 */
@Injectable()
export class PaddleProvider implements PaymentProvider {
  private readonly logger = new Logger(PaddleProvider.name);

  readonly id: PaymentProviderId = 'PADDLE';
  readonly featureFlagKey = 'payment_paddle';
  readonly supportsAutoRenew = true;
  readonly supportsPortal = true;

  constructor(private configService: ConfigService) {}

  private get apiBase(): string {
    return this.configService.get<string>(
      'PADDLE_API_BASE',
      'https://api.paddle.com',
    );
  }

  private get headers() {
    const key = this.configService.get<string>('PADDLE_API_KEY', '');
    if (!key) throw new BadRequestException('PADDLE_API_KEY is not configured.');
    return {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    };
  }

  private resolvePriceId(envKey: string | undefined): string {
    const id = envKey ? this.configService.get<string>(envKey, '') : '';
    if (!id) {
      throw new BadRequestException(
        `Paddle price ID not configured (env ${envKey}).`,
      );
    }
    return id;
  }

  private async createTransaction(
    priceId: string,
    customData: Record<string, string>,
    email: string,
  ): Promise<CheckoutResult> {
    const response = await axios.post<{
      data?: { id?: string; checkout?: { url?: string } };
    }>(
      `${this.apiBase}/transactions`,
      {
        items: [{ price_id: priceId, quantity: 1 }],
        custom_data: customData,
        customer: email ? { email } : undefined,
      },
      { headers: this.headers },
    );
    const url = response.data?.data?.checkout?.url ?? '';
    const checkoutId = response.data?.data?.id ?? '';
    if (!url) {
      // Paddle only returns checkout.url when a default payment link is set in
      // the seller dashboard (Checkout settings). Surface a clear error.
      throw new BadRequestException(
        'Paddle did not return a checkout URL — configure a default payment link in the Paddle dashboard.',
      );
    }
    return { checkoutId, url };
  }

  async createSubscriptionCheckout(
    params: CheckoutParams,
  ): Promise<CheckoutResult> {
    const plan = getPlanBySlug(params.planSlug);
    if (!plan || plan.price === 0) {
      throw new BadRequestException(`Invalid plan: ${params.planSlug}`);
    }
    const price = this.resolvePriceId(
      getPlanPriceEnvKey(plan, this.id, params.billing),
    );
    return this.createTransaction(
      price,
      {
        userId: params.userId,
        planSlug: params.planSlug,
        billing: params.billing,
      },
      params.email,
    );
  }

  async createTopUpCheckout(
    params: TopUpCheckoutParams,
  ): Promise<CheckoutResult> {
    const topUp = getTopUpBySlug(params.topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${params.topUpSlug}`);
    }
    const price = this.resolvePriceId(
      topUp.providerKeys?.[this.id]?.oneTimeEnvKey,
    );
    return this.createTransaction(
      price,
      {
        userId: params.userId,
        topUpSlug: params.topUpSlug,
        isTopUp: 'true',
      },
      params.email,
    );
  }

  async cancelSubscription(providerSubscriptionId: string): Promise<boolean> {
    try {
      await axios.post(
        `${this.apiBase}/subscriptions/${providerSubscriptionId}/cancel`,
        { effective_from: 'next_billing_period' },
        { headers: this.headers },
      );
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to cancel Paddle subscription ${providerSubscriptionId}: ${message}`,
      );
      return false;
    }
  }

  async changePlan(
    providerSubscriptionId: string,
    planSlug: string,
    billing: 'monthly' | 'annual',
  ): Promise<boolean> {
    const plan = getPlanBySlug(planSlug);
    if (!plan) return false;
    const envKey = getPlanPriceEnvKey(plan, this.id, billing);
    const price = envKey ? this.configService.get<string>(envKey, '') : '';
    if (!price) return false;
    try {
      await axios.patch(
        `${this.apiBase}/subscriptions/${providerSubscriptionId}`,
        {
          items: [{ price_id: price, quantity: 1 }],
          proration_billing_mode: 'full_immediately',
          custom_data: { planSlug, billing },
        },
        { headers: this.headers },
      );
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to change Paddle plan for ${providerSubscriptionId}: ${message}`,
      );
      return false;
    }
  }

  verifyWebhookSignature(
    rawBody: Buffer | string,
    headers: Record<string, string | undefined>,
  ): boolean {
    const secret = this.configService.get<string>(
      'PADDLE_NOTIFICATION_SECRET',
      '',
    );
    const header = headers['paddle-signature'];
    if (!secret || !header) {
      this.logger.error('Paddle webhook secret/signature missing');
      return false;
    }
    // Header format: "ts=<unix>;h1=<hmac>"
    const parts = Object.fromEntries(
      header.split(';').map((p) => {
        const [k, v] = p.split('=');
        return [k, v];
      }),
    );
    const ts = parts['ts'];
    const h1 = parts['h1'];
    if (!ts || !h1) return false;
    const body =
      typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');
    const digest = crypto
      .createHmac('sha256', secret)
      .update(`${ts}:${body}`)
      .digest('hex');
    try {
      return crypto.timingSafeEqual(
        Buffer.from(digest),
        Buffer.from(h1),
      );
    } catch {
      return false;
    }
  }

  parseWebhookEvent(body: unknown): NormalizedSubscriptionEvent {
    const event = (body ?? {}) as {
      event_type?: string;
      data?: Record<string, unknown>;
    };
    const data = event.data ?? {};
    const custom = (data.custom_data ?? {}) as Record<string, string>;
    const base = {
      provider: this.id,
      userId: custom.userId || undefined,
      planSlug: custom.planSlug || undefined,
      billing: (custom.billing === 'annual' ? 'annual' : 'monthly') as
        | 'monthly'
        | 'annual',
      raw: body,
    };

    switch (event.event_type) {
      case 'subscription.created':
      case 'subscription.activated':
        return {
          ...base,
          type: 'subscription_activated',
          providerSubscriptionId: String(data.id ?? ''),
          providerCustomerId: String(data.customer_id ?? ''),
          status: String(data.status ?? 'active'),
          currentPeriodEnd: this.nextBilledAt(data),
        };
      case 'transaction.completed':
      case 'transaction.paid': {
        if (custom.isTopUp === 'true' && !data.subscription_id) {
          return {
            ...base,
            type: 'topup_paid',
            topUpSlug: custom.topUpSlug || undefined,
            providerOrderId: String(data.id ?? ''),
            providerCustomerId: String(data.customer_id ?? ''),
          };
        }
        return {
          ...base,
          type: 'subscription_renewed',
          providerSubscriptionId: String(data.subscription_id ?? ''),
          providerCustomerId: String(data.customer_id ?? ''),
          isInitialPayment: String(data.origin ?? '') === 'subscription_create',
        };
      }
      case 'transaction.payment_failed':
        return {
          ...base,
          type: 'subscription_payment_failed',
          providerSubscriptionId: String(data.subscription_id ?? ''),
        };
      case 'subscription.updated': {
        const items = data.items as
          | Array<{ price?: { id?: string } }>
          | undefined;
        const priceId = items?.[0]?.price?.id ?? '';
        let planSlug = custom.planSlug;
        let billing = base.billing;
        if (priceId) {
          const match = getPlanByProviderPriceId(this.id, priceId, (k) =>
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
          providerSubscriptionId: String(data.id ?? ''),
          planSlug,
          billing,
          status: String(data.status ?? ''),
          currentPeriodEnd: this.nextBilledAt(data),
        };
      }
      case 'subscription.canceled':
        return {
          ...base,
          type: 'subscription_cancelled',
          providerSubscriptionId: String(data.id ?? ''),
        };
      default:
        return { ...base, type: 'unhandled' };
    }
  }

  private nextBilledAt(data: Record<string, unknown>): Date | null {
    const next = data.next_billed_at as string | undefined;
    return next ? new Date(next) : null;
  }

  async fetchSubscriptionStatus(
    providerSubscriptionId: string,
  ): Promise<ProviderSubscriptionStatus | null> {
    try {
      const response = await axios.get<{
        data?: { status?: string; next_billed_at?: string };
      }>(`${this.apiBase}/subscriptions/${providerSubscriptionId}`, {
        headers: this.headers,
      });
      const data = response.data?.data;
      if (!data) return null;
      return {
        status: String(data.status ?? ''),
        renewsAt: data.next_billed_at ?? null,
        endsAt: null,
      };
    } catch {
      return null;
    }
  }
}
