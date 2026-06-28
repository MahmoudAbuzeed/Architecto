/**
 * Canonical conversion-funnel event names — the single source of truth shared by
 * the backend emit points, the client-side track helper, and the admin funnel
 * report. Stored as a plain string column (no DB enum) so adding a step here is
 * the only change required.
 *
 * Funnel order (top → bottom):
 *   free_design_used  → the free user spent their one "taste" design
 *   value_reveal_shown / value_reveal_cta_clicked → the post-taste upsell moment
 *   upgrade_modal_shown → any paywall modal surfaced
 *   pricing_viewed    → landed on the pricing page
 *   checkout_started  → provider checkout created (pre-redirect)
 *   subscription_activated → conversion completed (paid)
 */
export const CONVERSION_EVENTS = {
  FREE_DESIGN_USED: 'free_design_used',
  VALUE_REVEAL_SHOWN: 'value_reveal_shown',
  VALUE_REVEAL_CTA_CLICKED: 'value_reveal_cta_clicked',
  UPGRADE_MODAL_SHOWN: 'upgrade_modal_shown',
  PRICING_VIEWED: 'pricing_viewed',
  CHECKOUT_STARTED: 'checkout_started',
  SUBSCRIPTION_ACTIVATED: 'subscription_activated',
} as const;

export type ConversionEventType =
  (typeof CONVERSION_EVENTS)[keyof typeof CONVERSION_EVENTS];

/** All known event names, in funnel order. Used by the admin funnel report. */
export const CONVERSION_FUNNEL_ORDER: ConversionEventType[] = [
  CONVERSION_EVENTS.FREE_DESIGN_USED,
  CONVERSION_EVENTS.VALUE_REVEAL_SHOWN,
  CONVERSION_EVENTS.VALUE_REVEAL_CTA_CLICKED,
  CONVERSION_EVENTS.UPGRADE_MODAL_SHOWN,
  CONVERSION_EVENTS.PRICING_VIEWED,
  CONVERSION_EVENTS.CHECKOUT_STARTED,
  CONVERSION_EVENTS.SUBSCRIPTION_ACTIVATED,
];

/**
 * Events the client is allowed to emit via POST /analytics/event. Server-truth
 * events (free_design_used, checkout_started, subscription_activated) are NOT in
 * this list — they're emitted backend-side only so they can't be spoofed.
 */
export const CLIENT_EMITTABLE_EVENTS: ConversionEventType[] = [
  CONVERSION_EVENTS.VALUE_REVEAL_SHOWN,
  CONVERSION_EVENTS.VALUE_REVEAL_CTA_CLICKED,
  CONVERSION_EVENTS.UPGRADE_MODAL_SHOWN,
  CONVERSION_EVENTS.PRICING_VIEWED,
];
