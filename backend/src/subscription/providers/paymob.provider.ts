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
  TopUpCheckoutParams,
} from './payment-provider.interface';
import { getPlanBySlug, getTopUpBySlug } from '../plans.config';

/**
 * Paymob (MENA) integration via the unified intention flow.
 *
 * Paymob has no first-class recurring-subscription product, so subscriptions
 * here are ONE-TIME charges with manual renewal: we create a subscription row
 * on a successful payment and the reconciliation cron expires it at period end
 * (no auto-renew). Charges are in EGP. Docs: https://developers.paymob.com/
 */
@Injectable()
export class PaymobProvider implements PaymentProvider {
  private readonly logger = new Logger(PaymobProvider.name);
  private readonly apiBase = 'https://accept.paymob.com';

  readonly id: PaymentProviderId = 'PAYMOB';
  readonly featureFlagKey = 'payment_paymob';
  readonly supportsAutoRenew = false;
  readonly supportsPortal = false;

  constructor(private configService: ConfigService) {}

  private get secretKey(): string {
    const key = this.configService.get<string>('PAYMOB_SECRET_KEY', '');
    if (!key)
      throw new BadRequestException('PAYMOB_SECRET_KEY is not configured.');
    return key;
  }

  private get publicKey(): string {
    const key = this.configService.get<string>('PAYMOB_PUBLIC_KEY', '');
    if (!key)
      throw new BadRequestException('PAYMOB_PUBLIC_KEY is not configured.');
    return key;
  }

  private resolveIntegrationId(envKey: string | undefined): number {
    const raw = envKey ? this.configService.get<string>(envKey, '') : '';
    const id = Number(raw);
    if (!raw || Number.isNaN(id)) {
      throw new BadRequestException(
        `Paymob integration ID not configured (env ${envKey}).`,
      );
    }
    return id;
  }

  private async createIntention(opts: {
    amount: number;
    currency: string;
    integrationId: number;
    email: string;
    name: string;
    extras: Record<string, string>;
  }): Promise<CheckoutResult> {
    const [firstName, ...rest] = (opts.name || 'Customer').split(' ');
    const response = await axios.post<{ client_secret?: string; id?: string }>(
      `${this.apiBase}/v1/intention/`,
      {
        amount: opts.amount,
        currency: opts.currency,
        payment_methods: [opts.integrationId],
        items: [
          {
            name: opts.extras.planSlug || opts.extras.topUpSlug || 'purchase',
            amount: opts.amount,
            quantity: 1,
          },
        ],
        billing_data: {
          email: opts.email,
          first_name: firstName || 'Customer',
          last_name: rest.join(' ') || 'User',
          phone_number: 'NA',
        },
        extras: opts.extras,
      },
      {
        headers: {
          Authorization: `Token ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      },
    );
    const clientSecret = response.data?.client_secret ?? '';
    if (!clientSecret) {
      throw new BadRequestException('Paymob did not return a client secret.');
    }
    const url = `${this.apiBase}/unifiedcheckout/?publicKey=${encodeURIComponent(
      this.publicKey,
    )}&clientSecret=${encodeURIComponent(clientSecret)}`;
    return { checkoutId: String(response.data?.id ?? clientSecret), url };
  }

  async createSubscriptionCheckout(
    params: CheckoutParams,
  ): Promise<CheckoutResult> {
    const plan = getPlanBySlug(params.planSlug);
    if (!plan || plan.price === 0) {
      throw new BadRequestException(`Invalid plan: ${params.planSlug}`);
    }
    const keys = plan.providerKeys?.[this.id];
    const integrationId = this.resolveIntegrationId(keys?.monthlyEnvKey);
    // Monthly honors the launch offer (mirrors the USD offerPrice) so the EGP
    // charged matches the discounted EGP shown on the pricing page. Annual has
    // no offer.
    const amount =
      params.billing === 'annual'
        ? (keys?.annualAmount ?? plan.annualPrice ?? plan.price * 12)
        : (keys?.offerMonthlyAmount ??
          keys?.monthlyAmount ??
          plan.offerPrice ??
          plan.price);
    return this.createIntention({
      amount,
      currency: keys?.currency ?? 'EGP',
      integrationId,
      email: params.email,
      name: params.name,
      extras: {
        userId: params.userId,
        planSlug: params.planSlug,
        billing: params.billing,
        isTopUp: 'false',
      },
    });
  }

  async createTopUpCheckout(
    params: TopUpCheckoutParams,
  ): Promise<CheckoutResult> {
    const topUp = getTopUpBySlug(params.topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${params.topUpSlug}`);
    }
    const keys = topUp.providerKeys?.[this.id];
    const integrationId = this.resolveIntegrationId(keys?.oneTimeEnvKey);
    return this.createIntention({
      amount: keys?.amount ?? topUp.price,
      currency: keys?.currency ?? 'EGP',
      integrationId,
      email: params.email,
      name: params.name,
      extras: {
        userId: params.userId,
        topUpSlug: params.topUpSlug,
        isTopUp: 'true',
      },
    });
  }

  // One-time provider — nothing to cancel at Paymob; allow the DB cancel to proceed.
  async cancelSubscription(): Promise<boolean> {
    return true;
  }

  /**
   * Verify the Paymob transaction callback HMAC (SHA-512 over an ordered subset
   * of the transaction object). The provided hmac arrives as a query param; the
   * controller forwards it as the `x-paymob-hmac` header.
   */
  verifyWebhookSignature(
    _rawBody: Buffer | string,
    headers: Record<string, string | undefined>,
    body?: unknown,
  ): boolean {
    const secret = this.configService.get<string>('PAYMOB_HMAC_SECRET', '');
    const provided = headers['x-paymob-hmac'] ?? headers['hmac'] ?? undefined;
    if (!secret || !provided) {
      this.logger.error('Paymob HMAC secret/signature missing');
      return false;
    }
    const parsed = (body ?? {}) as { obj?: Record<string, unknown> };
    const obj = parsed.obj;
    if (!obj) return false;
    const concatenated = this.hmacString(obj);
    const digest = crypto
      .createHmac('sha512', secret)
      .update(concatenated)
      .digest('hex');
    return digest === provided;
  }

  /** Ordered fields Paymob concatenates for the transaction-callback HMAC. */
  private hmacString(obj: Record<string, unknown>): string {
    const get = (path: string): string => {
      const val = path
        .split('.')
        .reduce<unknown>(
          (acc, k) =>
            acc && typeof acc === 'object'
              ? (acc as Record<string, unknown>)[k]
              : undefined,
          obj,
        );
      if (val === undefined || val === null) return '';
      return String(val);
    };
    return [
      'amount_cents',
      'created_at',
      'currency',
      'error_occured',
      'has_parent_transaction',
      'id',
      'integration_id',
      'is_3d_secure',
      'is_auth',
      'is_capture',
      'is_refunded',
      'is_standalone_payment',
      'is_voided',
      'order.id',
      'owner',
      'pending',
      'source_data.pan',
      'source_data.sub_type',
      'source_data.type',
      'success',
    ]
      .map(get)
      .join('');
  }

  parseWebhookEvent(body: unknown): NormalizedSubscriptionEvent {
    const parsed = (body ?? {}) as {
      type?: string;
      obj?: Record<string, unknown>;
    };
    const obj = parsed.obj ?? {};
    const claims = (obj.payment_key_claims ?? {}) as Record<string, unknown>;
    const extra = (claims.extra ?? {}) as Record<string, string>;
    const order = (obj.order ?? {}) as Record<string, unknown>;
    const orderId = String(order.id ?? obj.id ?? '');
    const success = obj.success === true || obj.success === 'true';

    const billing: 'monthly' | 'annual' =
      extra.billing === 'annual' ? 'annual' : 'monthly';
    const base = {
      provider: this.id,
      userId: extra.userId || undefined,
      planSlug: extra.planSlug || undefined,
      billing,
      raw: body,
    };

    if (!success) {
      // A failed standalone payment can't move an existing sub to PAST_DUE
      // (no provider subscription id), so just log it.
      return { ...base, type: 'unhandled', status: 'failed' };
    }

    if (extra.isTopUp === 'true') {
      return {
        ...base,
        type: 'topup_paid',
        topUpSlug: extra.topUpSlug || undefined,
        providerOrderId: orderId,
      };
    }

    // One-time subscription activation. Synthesize a stable provider id from the
    // Paymob order so the (provider, providerSubscriptionId) unique key holds.
    return {
      ...base,
      type: 'subscription_activated',
      providerSubscriptionId: `paymob-order-${orderId}`,
      providerCustomerId: String(extra.userId ?? ''),
      providerOrderId: orderId,
      status: 'active',
    };
  }
}
