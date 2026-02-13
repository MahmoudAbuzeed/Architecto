/**
 * Portable fetch — uses native fetch (Node 18+) or falls back to node-fetch.
 */

let _fetch: typeof globalThis.fetch;

if (typeof globalThis.fetch === 'function') {
  _fetch = globalThis.fetch;
} else {
  // Dynamic import so the bundler includes node-fetch
  const mod = await import('node-fetch');
  _fetch = mod.default as unknown as typeof globalThis.fetch;
}

export default _fetch;
