/**
 * The landing page and /pricing default to the visitor's likely currency —
 * EGP for devices that look Egyptian (see detectPreferredCurrency), USD
 * everywhere else — with the /pricing toggle as the manual override.
 *
 * Flip to `false` to hide USD entirely and force the EGP (Paymob) price to
 * primary (used during Paymob's approval review, when the charged EGP amounts
 * must be the prices shown on public pages).
 */
export const SHOW_USD_PRICING = true;

/**
 * Format a Paymob amount in minor units (piastres, 1 EGP = 100) as a display
 * price, e.g. 95000 → "EGP 950". Returns null when no EGP pricing exists.
 */
export function formatEgp(amountInMinorUnits?: number): string | null {
  if (amountInMinorUnits == null) return null;
  return `EGP ${(amountInMinorUnits / 100).toLocaleString()}`;
}

export type DisplayCurrency = 'USD' | 'EGP';

/** Persisted USD/EGP toggle choice from /pricing — shared with the landing page. */
export const PAY_CURRENCY_STORAGE_KEY = 'payCurrency';

/**
 * Zero-network Egypt guess: Egypt has exactly one IANA timezone, so the device
 * timezone is a reliable proxy, with the Egyptian Arabic locale as a backup
 * signal. Only picks the DEFAULT currency — the /pricing toggle always wins.
 */
export function isLikelyEgypt(): boolean {
  try {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Cairo') return true;
  } catch {
    // Intl timezone unsupported — fall through to the locale check.
  }
  return navigator.languages?.some((lang) => lang.toLowerCase().startsWith('ar-eg')) ?? false;
}

/**
 * Currency to price public pages in, before live-provider availability and
 * Paymob-review mode (SHOW_USD_PRICING off) are applied on top: an explicit
 * past toggle choice wins, then the Egypt geo guess, then USD.
 */
export function detectPreferredCurrency(): DisplayCurrency {
  const saved = localStorage.getItem(PAY_CURRENCY_STORAGE_KEY);
  if (saved === 'USD' || saved === 'EGP') return saved;
  return isLikelyEgypt() ? 'EGP' : 'USD';
}
