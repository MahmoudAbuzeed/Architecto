/**
 * Internal types describing the shape of LemonSqueezy webhook payloads
 * after they've passed the LsWebhookValidationPipe at the controller.
 * Handlers in `subscription.service.ts` receive these directly via
 * `LsWebhookEvent.data` / `.meta` — using these interfaces lets TS narrow
 * field access without re-parsing.
 */

export interface LsBaseAttributes {
  status?: string;
  customer_id?: string | number;
  order_id?: string | number;
  subscription_id?: string | number;
  variant_id?: string | number;
  user_email?: string;
  renews_at?: string | null;
  ends_at?: string | null;
  cancelled?: boolean;
  /** Index signature so additional LS-side fields don't break compilation. */
  [key: string]: unknown;
}

export interface LsWebhookData {
  id?: string | number;
  attributes?: LsBaseAttributes;
  [key: string]: unknown;
}

export interface LsWebhookMeta {
  event_name?: string;
  custom_data?: Record<string, unknown>;
  [key: string]: unknown;
}
