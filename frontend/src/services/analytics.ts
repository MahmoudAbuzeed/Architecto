import api from './api';

/**
 * Canonical client-emittable conversion-funnel event names. Mirrors the
 * backend whitelist (CLIENT_EMITTABLE_EVENTS in
 * backend/src/analytics/conversion-events.ts). Server-truth events
 * (free_design_used, checkout_started, subscription_activated) are emitted
 * backend-side only and intentionally absent here.
 */
export type ClientConversionEvent =
  | 'value_reveal_shown'
  | 'value_reveal_cta_clicked'
  | 'upgrade_modal_shown'
  | 'pricing_viewed';

/**
 * Fire-and-forget conversion funnel tracking. Never throws — analytics must not
 * break the UI flow it's attached to.
 */
export function trackConversion(
  type: ClientConversionEvent,
  metadata?: Record<string, unknown>,
): void {
  api.post('/analytics/event', { type, metadata }).catch(() => {
    /* swallow — tracking is best-effort */
  });
}

export interface FunnelStep {
  type: string;
  count: number;
  rate: number;
}

export interface FunnelReport {
  since: string;
  steps: FunnelStep[];
}

export const analyticsService = {
  getFunnel: (days = 30): Promise<FunnelReport> =>
    api.get('/analytics/funnel', { params: { days } }).then((r) => r.data),
};
