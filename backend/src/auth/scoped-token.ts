/**
 * Tokens Architecto signs for another service (see `lamma-bridge`). They share
 * the signing key and issuer with Architecto's own sessions, so every place
 * that accepts an Architecto token must refuse them.
 */
export const LAMMA_ADMIN_TOKEN_TYPE = 'lamma_admin';
export const LAMMA_ADMIN_AUDIENCE = 'lamma-admin';

/** True for a token meant for another service rather than an Architecto session. */
export function isScopedToken(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') return false;
  const claims = payload as { typ?: unknown; aud?: unknown };
  return claims.typ === LAMMA_ADMIN_TOKEN_TYPE || claims.aud !== undefined;
}
