import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import * as Sentry from '@sentry/react';
import './index.css';
// Self-host Monaco (loader.config) before any editor mounts — see lib/monaco-setup.
import './lib/monaco-setup';
import { captureAttribution } from './lib/attribution';
import { initPosthog } from './lib/posthog';
import App from './App';

// Remember first-touch utm_*/referrer before the router strips the URL.
captureAttribution();
// No-op unless VITE_POSTHOG_KEY is configured.
initPosthog();

// After a new deploy, Vite rotates hashed chunk filenames. A tab still holding a
// stale index.html requests an old chunk (e.g. MermaidDiagram-<hash>.js) that no
// longer exists, so the dynamic import fails with "Failed to fetch dynamically
// imported module". Vite dispatches `vite:preloadError` in that case — reload once
// to pick up the fresh asset manifest. A short time-based guard prevents a reload
// loop if the asset is genuinely unreachable (offline, real 500, etc.).
window.addEventListener('vite:preloadError', () => {
  const KEY = 'vite-preload-reloaded-at';
  const last = Number(sessionStorage.getItem(KEY) || 0);
  if (Date.now() - last > 10_000) {
    sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  }
});

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    tracesSampleRate: import.meta.env.PROD ? 0.2 : 1.0,
    sendDefaultPii: false,
  });
}

// A little hello for the curious engineer who opens DevTools.
if (import.meta.env.PROD) {
  console.log(
    '%cArchitecto%c\nPoking around the console? You\'d probably enjoy designing systems here too.\nThere are only two hard things in CS: cache invalidation, naming things, and off-by-one errors.',
    'font-size:20px;font-weight:bold;color:#6366f1',
    'font-size:12px;color:#888',
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
);
