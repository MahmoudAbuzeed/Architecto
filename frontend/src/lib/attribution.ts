/**
 * First-touch marketing attribution. On the visitor's first page load we
 * remember utm_* params and the external referrer in localStorage; when they
 * later register, auth.service replays them so the backend can stamp the User
 * row (signupSource/Medium/Campaign/Referrer). First touch wins — a later
 * visit with different UTMs does not overwrite the original source.
 */

const STORAGE_KEY = 'architecto-attribution';

export interface Attribution {
  signupSource?: string;
  signupMedium?: string;
  signupCampaign?: string;
  signupReferrer?: string;
}

const clip = (value: string | null, max: number): string | undefined =>
  value ? value.slice(0, max) : undefined;

/** Capture utm params + referrer once per browser. Call on app boot, before routing. */
export function captureAttribution(): void {
  try {
    if (localStorage.getItem(STORAGE_KEY)) return;

    const params = new URLSearchParams(window.location.search);
    const referrer = document.referrer;
    // Ignore internal navigation referrers (own origin) — they carry no signal.
    const externalReferrer =
      referrer && !referrer.startsWith(window.location.origin)
        ? referrer
        : null;

    const attribution: Attribution = {
      signupSource: clip(params.get('utm_source'), 200),
      signupMedium: clip(params.get('utm_medium'), 200),
      signupCampaign: clip(params.get('utm_campaign'), 200),
      signupReferrer: clip(externalReferrer, 500),
    };

    // Nothing to remember for a direct, param-less visit.
    if (!Object.values(attribution).some(Boolean)) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    /* storage unavailable (private mode etc.) — attribution is best-effort */
  }
}

/** Stored first-touch attribution, or {} when the visit was direct. */
export function getStoredAttribution(): Attribution {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Attribution;
    return {
      ...(parsed.signupSource && { signupSource: parsed.signupSource }),
      ...(parsed.signupMedium && { signupMedium: parsed.signupMedium }),
      ...(parsed.signupCampaign && { signupCampaign: parsed.signupCampaign }),
      ...(parsed.signupReferrer && { signupReferrer: parsed.signupReferrer }),
    };
  } catch {
    return {};
  }
}
