/**
 * Optional PostHog wrapper. Enabled only when VITE_POSTHOG_KEY is set — every
 * export is a safe no-op otherwise, so call sites never need to guard.
 *
 * What it adds on top of the first-party funnel (services/analytics.ts):
 * anonymous traffic (public topic pages, landing), referrer/UTM person
 * properties, and dashboards without building admin UI. The first-party
 * conversion events remain the source of truth; trackConversion mirrors them
 * here so both systems see the same funnel names.
 */
import posthog from 'posthog-js';

const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const enabled = Boolean(key);

export function initPosthog(): void {
  if (!enabled) return;
  posthog.init(key!, {
    api_host:
      (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ||
      'https://us.i.posthog.com',
    // SPA: capture a pageview on every history change, not just first load.
    capture_pageview: 'history_change',
    autocapture: false, // pageviews + explicit events only — keep the event stream lean
    persistence: 'localStorage',
  });
}

export function phCapture(
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (!enabled) return;
  try {
    posthog.capture(event, properties);
  } catch {
    /* analytics must never break the flow it's attached to */
  }
}

/** Link the anonymous visitor to their account after login/signup. */
export function phIdentify(userId: string): void {
  if (!enabled) return;
  try {
    posthog.identify(userId);
  } catch {
    /* best-effort */
  }
}

export function phReset(): void {
  if (!enabled) return;
  try {
    posthog.reset();
  } catch {
    /* best-effort */
  }
}
