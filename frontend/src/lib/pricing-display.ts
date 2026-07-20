/**
 * Paymob's approval review requires the charged EGP amounts to be the prices
 * shown on public pages. While the review is in progress, USD prices are
 * hidden on the landing page and /pricing and the EGP (Paymob) price is shown
 * as the primary figure instead.
 *
 * Flip back to `true` once Paymob approves to restore USD-primary display
 * (EGP then shows as the small secondary label again).
 */
export const SHOW_USD_PRICING = false;

/**
 * Format a Paymob amount in minor units (piastres, 1 EGP = 100) as a display
 * price, e.g. 95000 → "EGP 950". Returns null when no EGP pricing exists.
 */
export function formatEgp(amountInMinorUnits?: number): string | null {
  if (amountInMinorUnits == null) return null;
  return `EGP ${(amountInMinorUnits / 100).toLocaleString()}`;
}
