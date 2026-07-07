import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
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

@Injectable()
export class StripeProvider implements PaymentProvider {
  private readonly logger = new Logger(StripeProvider.name);
  private _client: Stripe | null = null;

  readonly id: PaymentProviderId = 'STRIPE';
  readonly featureFlagKey = 'payment_stripe';
  readonly supportsAutoRenew = true;
  readonly supportsPortal = true;

  constructor(private configService: ConfigService) {}

  private get client(): Stripe {
    if (!this._client) {
      const key = this.configService.get<string>('STRIPE_SECRET_KEY', '');
      if (!key) {
        throw new BadRequestException('STRIPE_SECRET_KEY is not configured.');
      }
      this._client = new Stripe(key);
    }
    return this._client;
  }

  private resolvePriceId(envKey: string | undefined): string {
    const id = envKey ? this.configService.get<string>(envKey, '') : '';
    if (!id) {
      throw new BadRequestException(
        `Stripe price ID not configured (env ${envKey}).`,
      );
    }
    return id;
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
    const session = await this.client.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      customer_email: params.email,
      success_url: params.redirectUrl,
      cancel_url: params.redirectUrl,
      metadata: {
        userId: params.userId,
        planSlug: params.planSlug,
        billing: params.billing,
      },
      subscription_data: {
        metadata: {
          userId: params.userId,
          planSlug: params.planSlug,
          billing: params.billing,
        },
      },
    });
    return { checkoutId: session.id, url: session.url ?? '' };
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
    const session = await this.client.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price, quantity: 1 }],
      customer_email: params.email,
      success_url: params.redirectUrl,
      cancel_url: params.redirectUrl,
      metadata: {
        userId: params.userId,
        topUpSlug: params.topUpSlug,
        isTopUp: 'true',
      },
    });
    return { checkoutId: session.id, url: session.url ?? '' };
  }

  async cancelSubscription(providerSubscriptionId: string): Promise<boolean> {
    try {
      // Stay active until period end, matching the other providers' behavior.
      await this.client.subscriptions.update(providerSubscriptionId, {
        cancel_at_period_end: true,
      });
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to cancel Stripe subscription ${providerSubscriptionId}: ${message}`,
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
    const priceEnvKey = getPlanPriceEnvKey(plan, this.id, billing);
    const price = priceEnvKey
      ? this.configService.get<string>(priceEnvKey, '')
      : '';
    if (!price) return false;
    try {
      const sub = await this.client.subscriptions.retrieve(
        providerSubscriptionId,
      );
      const itemId = sub.items.data[0]?.id;
      if (!itemId) return false;
      await this.client.subscriptions.update(providerSubscriptionId, {
        items: [{ id: itemId, price }],
        proration_behavior: 'none',
        metadata: { planSlug, billing },
      });
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to change Stripe plan for ${providerSubscriptionId}: ${message}`,
      );
      return false;
    }
  }

  verifyWebhookSignature(
    rawBody: Buffer | string,
    headers: Record<string, string | undefined>,
  ): boolean {
    const secret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET', '');
    const signature = headers['stripe-signature'];
    if (!secret || !signature) {
      this.logger.error('Stripe webhook secret/signature missing');
      return false;
    }
    try {
      this.client.webhooks.constructEvent(rawBody, signature, secret);
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Stripe signature verification failed: ${message}`);
      return false;
    }
  }

  parseWebhookEvent(body: unknown): NormalizedSubscriptionEvent {
    const event = (body ?? {}) as Stripe.Event;
    const base = { provider: this.id, raw: body };
    const obj = (event.data?.object ?? {}) as unknown as Record<
      string,
      unknown
    >;
    const metadata = (obj.metadata ?? {}) as Record<string, string>;

    switch (event.type) {
      case 'checkout.session.completed': {
        if (metadata.isTopUp === 'true') {
          return {
            ...base,
            type: 'topup_paid',
            userId: metadata.userId,
            topUpSlug: metadata.topUpSlug,
            providerOrderId: String(obj.id ?? ''),
            providerCustomerId: String(obj.customer ?? ''),
          };
        }
        return {
          ...base,
          type: 'subscription_activated',
          userId: metadata.userId,
          planSlug: metadata.planSlug,
          billing: metadata.billing === 'annual' ? 'annual' : 'monthly',
          providerSubscriptionId: String(obj.subscription ?? ''),
          providerCustomerId: String(obj.customer ?? ''),
          status: 'active',
        };
      }
      case 'invoice.paid': {
        const reason = String(obj.billing_reason ?? '');
        return {
          ...base,
          type: 'subscription_renewed',
          providerSubscriptionId: String(obj.subscription ?? ''),
          providerCustomerId: String(obj.customer ?? ''),
          isInitialPayment: reason === 'subscription_create',
        };
      }
      case 'invoice.payment_failed':
        return {
          ...base,
          type: 'subscription_payment_failed',
          providerSubscriptionId: String(obj.subscription ?? ''),
        };
      case 'customer.subscription.updated': {
        const items = obj.items as
          | { data?: Array<{ price?: { id?: string } }> }
          | undefined;
        const priceId = items?.data?.[0]?.price?.id ?? '';
        let planSlug = metadata.planSlug;
        let billing: 'monthly' | 'annual' =
          metadata.billing === 'annual' ? 'annual' : 'monthly';
        if (priceId) {
          const match = getPlanByProviderPriceId(this.id, priceId, (k) =>
            this.configService.get<string>(k),
          );
          if (match) {
            planSlug = match.plan.slug;
            billing = match.billing;
          }
        }
        const periodEnd = obj.current_period_end as number | undefined;
        return {
          ...base,
          type: 'subscription_updated',
          providerSubscriptionId: String(obj.id ?? ''),
          planSlug,
          billing,
          status: String(obj.status ?? ''),
          currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
        };
      }
      case 'customer.subscription.deleted':
        return {
          ...base,
          type: 'subscription_cancelled',
          providerSubscriptionId: String(obj.id ?? ''),
        };
      default:
        return { ...base, type: 'unhandled' };
    }
  }

  async getInvoicePortalUrl(
    providerCustomerId: string,
  ): Promise<string | null> {
    if (!providerCustomerId) return null;
    try {
      const session = await this.client.billingPortal.sessions.create({
        customer: providerCustomerId,
        return_url: this.configService.get<string>(
          'FRONTEND_URL',
          'http://localhost:5173',
        ),
      });
      return session.url;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to create Stripe portal session: ${message}`);
      return null;
    }
  }

  async fetchSubscriptionStatus(
    providerSubscriptionId: string,
  ): Promise<ProviderSubscriptionStatus | null> {
    try {
      const sub = await this.client.subscriptions.retrieve(
        providerSubscriptionId,
      );
      const periodEnd = (sub as unknown as { current_period_end?: number })
        .current_period_end;
      return {
        status: sub.status,
        renewsAt: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        endsAt: sub.cancel_at
          ? new Date(sub.cancel_at * 1000).toISOString()
          : null,
      };
    } catch {
      return null;
    }
  }
}
