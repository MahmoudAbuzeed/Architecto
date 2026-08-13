/**
 * USD is the primary displayed price on the landing page and /pricing, with the
 * charged EGP (Paymob) amount shown as a small secondary label on /pricing.
 *
 * Flip to `false` to hide USD and promote the EGP (Paymob) price to primary
 * (used during Paymob's approval review, when the charged EGP amounts must be
 * the prices shown on public pages).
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
