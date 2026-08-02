/**
 * Payment-provider abstraction.
 *
 * The app supports multiple payment processors (Lemon Squeezy, Stripe, Paddle,
 * Paymob). Each one implements this `PaymentProvider` strategy, and the
 * `SubscriptionService` depends only on the interface + the normalized event
 * shape below — never on a concrete provider. Provider-specific webhooks are
 * parsed into a single `NormalizedSubscriptionEvent` so the credit-granting
 * logic stays provider-agnostic.
 */

export type PaymentProviderId =
  | 'LEMON_SQUEEZY'
  | 'STRIPE'
  | 'PADDLE'
  | 'PAYMOB'
  | 'APPLE'; // Apple In-App Purchase via RevenueCat

export const PAYMENT_PROVIDER_IDS: PaymentProviderId[] = [
  'LEMON_SQUEEZY',
  'STRIPE',
  'PADDLE',
  'PAYMOB',
  'APPLE',
];

export interface CheckoutParams {
  userId: string;
  email: string;
  name: string;
  planSlug: string;
  billing: 'monthly' | 'annual';
  redirectUrl: string;
}

export interface TopUpCheckoutParams {
  userId: string;
  email: string;
  name: string;
  topUpSlug: string;
  redirectUrl: string;
}

export interface CheckoutResult {
  checkoutId: string;
  url: string;
}

/**
 * Provider-neutral event types. Each provider's webhook payload is mapped into
 * one of these so `SubscriptionService.handleProviderWebhook` can dispatch
 * without knowing which processor sent it.
 */
export type NormalizedEventType =
  | 'subscription_activated' // create or first paid invoice → grant credits
  | 'subscription_renewed' // recurring paid invoice → reset credits
  | 'subscription_payment_failed' // → mark PAST_DUE
  | 'subscription_updated' // status / plan change
  | 'subscription_cancelled' // → mark CANCELLED
  | 'subscription_expired' // → mark EXPIRED, clear credits
  | 'topup_paid' // one-time credit top-up paid
  | 'unhandled';

export interface NormalizedSubscriptionEvent {
  type: NormalizedEventType;
  provider: PaymentProviderId;
  /** Provider-side subscription identifier (absent for one-time top-ups). */
  providerSubscriptionId?: string;
  providerCustomerId?: string;
  providerOrderId?: string;
  /** Resolved from provider metadata/custom-data set at checkout time. */
  userId?: string;
  planSlug?: string;
  billing?: 'monthly' | 'annual';
  topUpSlug?: string;
  /** Raw provider status string, kept for logging. */
  status?: string;
  /** When the current period ends/renews, if the provider reports it. */
  currentPeriodEnd?: Date | null;
  /** True only for the first confirmed-paid invoice of a subscription. */
  isInitialPayment?: boolean;
  raw: unknown;
}

export interface ProviderSubscriptionStatus {
  status: string;
  renewsAt?: string | null;
  endsAt?: string | null;
}

export interface PaymentProvider {
  readonly id: PaymentProviderId;
  /** Feature-flag key that toggles this provider (e.g. `payment_stripe`). */
  readonly featureFlagKey: string;
  /** Whether the provider supports hands-off recurring billing. */
  readonly supportsAutoRenew: boolean;
  /** Whether the provider exposes a customer invoice/billing portal. */
  readonly supportsPortal: boolean;

  createSubscriptionCheckout(params: CheckoutParams): Promise<CheckoutResult>;
  createTopUpCheckout(params: TopUpCheckoutParams): Promise<CheckoutResult>;
  cancelSubscription(providerSubscriptionId: string): Promise<boolean>;

  /** In-place plan change (avoids a second concurrent subscription). */
  changePlan?(
    providerSubscriptionId: string,
    planSlug: string,
    billing: 'monthly' | 'annual',
  ): Promise<boolean>;

  verifyWebhookSignature(
    rawBody: Buffer | string,
    headers: Record<string, string | undefined>,
    /** Parsed JSON body — used by providers (e.g. Paymob) that sign payload fields. */
    body?: unknown,
  ): boolean;
  parseWebhookEvent(
    body: unknown,
    headers: Record<string, string | undefined>,
  ): NormalizedSubscriptionEvent;

  getInvoicePortalUrl?(providerCustomerId: string): Promise<string | null>;
  /** Used by the reconciliation cron to catch missed webhooks. */
  fetchSubscriptionStatus?(
    providerSubscriptionId: string,
  ): Promise<ProviderSubscriptionStatus | null>;
}
