import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import {
  CheckoutResult,
  NormalizedSubscriptionEvent,
  PaymentProvider,
  PaymentProviderId,
} from './payment-provider.interface';
import { getPlanByProviderPriceId } from '../plans.config';

const ANON_PREFIX = '$RCAnonymousID';

/** Safe stringify of an untyped webhook field (never "[object Object]"). */
function str(v: unknown): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  return '';
}

/**
 * RevenueCat (Apple In-App Purchase) provider.
 *
 * Unlike the web providers, purchases happen CLIENT-SIDE via StoreKit + the
 * RevenueCat SDK — there is no server-created checkout. RevenueCat validates the
 * App Store receipt and then POSTs a webhook here; we map its events onto the
 * shared `NormalizedSubscriptionEvent` so the provider-agnostic grant machinery
 * (`SubscriptionService.onActivated/onRenewed/onCancelledOrExpired`) flips the
 * single shared `Subscription` row — which is what makes `GET /auth/me` report
 * Pro to the mobile app.
 *
 * Identity: the mobile app calls `Purchases.logIn(user.id)`, so RevenueCat's
 * `app_user_id` on every event is the backend user to grant.
 */
@Injectable()
export class RevenueCatProvider implements PaymentProvider {
  private readonly logger = new Logger(RevenueCatProvider.name);

  readonly id: PaymentProviderId = 'APPLE';
  readonly featureFlagKey = 'payment_apple';
  readonly supportsAutoRenew = true;
  readonly supportsPortal = false;

  constructor(private configService: ConfigService) {}

  // Purchases are completed in-app via StoreKit — there is no server checkout.
  createSubscriptionCheckout(): Promise<CheckoutResult> {
    throw new BadRequestException(
      'Apple purchases are completed in-app via StoreKit.',
    );
  }
  createTopUpCheckout(): Promise<CheckoutResult> {
    throw new BadRequestException(
      'Apple purchases are completed in-app via StoreKit.',
    );
  }
  // Apple subscriptions are cancelled by the user in iOS Settings; there is no
  // server-side cancel. Returns false (logged upstream, harmless) if called.
  cancelSubscription(): Promise<boolean> {
    return Promise.resolve(false);
  }

  /**
   * RevenueCat signs webhooks by sending the verbatim value you configure in the
   * dashboard as the `Authorization` header — constant-time compare it against
   * REVENUECAT_WEBHOOK_AUTH (mirrors the HMAC compare in paddle.provider.ts).
   */
  verifyWebhookSignature(
    _rawBody: Buffer | string,
    headers: Record<string, string | undefined>,
  ): boolean {
    const expected = this.configService.get<string>(
      'REVENUECAT_WEBHOOK_AUTH',
      '',
    );
    const got = headers['authorization'];
    if (!expected || !got) {
      this.logger.error('RevenueCat webhook auth secret/header missing');
      return false;
    }
    const a = Buffer.from(got);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false; // timingSafeEqual throws otherwise
    try {
      return timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }

  parseWebhookEvent(body: unknown): NormalizedSubscriptionEvent {
    const e = ((body ?? {}) as Record<string, unknown>).event as
      | Record<string, unknown>
      | undefined;
    const base = { provider: this.id, raw: body };
    if (!e) return { ...base, type: 'unhandled' };

    const type = str(e.type);
    const productId = str(e.product_id);
    // original_transaction_id is stable across renewals → the row's id (drives
    // findSub + the @@unique(provider, providerSubscriptionId) idempotency).
    const originalTxId =
      str(e.original_transaction_id) || str(e.transaction_id);
    const match = productId
      ? getPlanByProviderPriceId(this.id, productId, (k) =>
          this.configService.get<string>(k),
        )
      : undefined;
    const expiresAt = this.toDate(e.expiration_at_ms);

    const common = {
      ...base,
      userId: this.resolveUserId(e),
      planSlug: match?.plan.slug,
      billing: match?.billing,
      providerSubscriptionId: originalTxId || undefined,
      currentPeriodEnd: expiresAt,
    };

    switch (type) {
      case 'INITIAL_PURCHASE':
        return {
          ...common,
          type: 'subscription_activated',
          status: 'active',
          isInitialPayment: true,
        };
      case 'RENEWAL':
        return { ...common, type: 'subscription_renewed', status: 'active' };
      case 'PRODUCT_CHANGE':
      case 'UNCANCELLATION':
        // Re-affirm the (possibly new) plan without re-granting credits.
        return { ...common, type: 'subscription_updated', status: 'active' };
      case 'EXPIRATION':
        return { ...common, type: 'subscription_expired', status: 'expired' };
      case 'CANCELLATION': {
        // Apple CANCELLATION usually means auto-renew turned OFF — the user
        // keeps access until expiry. Only revoke now on a refund or if it has
        // already expired; otherwise keep ACTIVE and let EXPIRATION revoke.
        const refunded = str(e.cancel_reason) === 'CUSTOMER_SUPPORT';
        const alreadyExpired = !!expiresAt && expiresAt.getTime() <= Date.now();
        if (refunded || alreadyExpired) {
          return { ...common, type: 'subscription_expired', status: 'expired' };
        }
        return { ...common, type: 'subscription_updated', status: 'active' };
      }
      // BILLING_ISSUE is deliberately left unhandled to preserve Apple's billing
      // grace period (access stays until EXPIRATION). NON_RENEWING_PURCHASE /
      // TRANSFER / SUBSCRIPTION_PAUSED aren't part of the Pro auto-renew flow.
      default:
        return { ...base, type: 'unhandled' };
    }
  }

  /**
   * The webhook's app_user_id should be the backend user id (the app calls
   * Purchases.logIn(user.id)). Fall back to aliases / the original id if a
   * purchase happened before login under an anonymous RevenueCat id.
   */
  private resolveUserId(e: Record<string, unknown>): string | undefined {
    const primary = str(e.app_user_id);
    if (primary && !primary.startsWith(ANON_PREFIX)) return primary;
    const aliases = Array.isArray(e.aliases)
      ? (e.aliases as unknown[]).map((a) => str(a))
      : [];
    const fromAlias = aliases.find((a) => a && !a.startsWith(ANON_PREFIX));
    if (fromAlias) return fromAlias;
    const original = str(e.original_app_user_id);
    return original && !original.startsWith(ANON_PREFIX) ? original : undefined;
  }

  private toDate(ms: unknown): Date | null {
    const n = typeof ms === 'number' ? ms : Number(ms);
    return Number.isFinite(n) && n > 0 ? new Date(n) : null;
  }
}
