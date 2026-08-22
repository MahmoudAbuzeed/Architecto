import { tokenStorage } from './tokenStorage';

/**
 * First-party activity tracker (page views, visible time-on-page, key
 * interactions) feeding the admin "User Analytics" dashboard.
 *
 * Module singleton: all state lives outside React so StrictMode double-mounts
 * and re-renders can't duplicate events. Page views are deduped on React
 * Router's location.key (unique per navigation, identical across StrictMode
 * double-fires). Only logged-in users are tracked; /admin routes are excluded
 * so admins browsing the dashboard don't pollute it.
 */

interface ActivityEventItem {
  type: 'page_view' | 'page_leave' | 'interaction';
  path: string;
  name?: string;
  durationMs?: number;
  referrer?: string;
  metadata?: Record<string, unknown>;
}

const FLUSH_INTERVAL_MS = 10_000;
const FLUSH_AT_QUEUE_SIZE = 20;
const MIN_LEAVE_DELTA_MS = 1_000;
const MAX_DURATION_MS = 21_600_000; // 6h — matches the backend DTO cap
const SESSION_KEY = 'arch.activity.sid';

let queue: ActivityEventItem[] = [];
let flushTimer: ReturnType<typeof setInterval> | null = null;
let listenersAttached = false;

let lastLocationKey: string | null = null;
let currentPath: string | null = null; // normalized
let visibleSince: number | null = null; // performance.now() when page became visible
let accumulatedMs = 0;

/** Collapse volatile segments (UUIDs, long hex ids, numeric ids) to :id. */
export function normalizePath(pathname: string): string {
  const normalized = pathname
    .split('/')
    .map((seg) => {
      if (!seg) return seg;
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(seg)) return ':id';
      if (/^[0-9a-f]{16,}$/i.test(seg)) return ':id';
      if (/^\d+$/.test(seg)) return ':id';
      return seg;
    })
    .join('/');
  return normalized.slice(0, 512);
}

function getSessionId(): string {
  let sid = sessionStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, sid);
  }
  return sid;
}

function isTrackablePath(pathname: string): boolean {
  return !pathname.startsWith('/admin');
}

function enqueue(evt: ActivityEventItem): void {
  queue.push(evt);
  if (queue.length >= FLUSH_AT_QUEUE_SIZE) {
    void flush();
  } else if (!flushTimer) {
    flushTimer = setInterval(() => void flush(), FLUSH_INTERVAL_MS);
  }
}

/**
 * Send queued events. Raw fetch (not the axios instance) because axios can't
 * set `keepalive`, which we need for pagehide flushes; keepalive-fetch is used
 * over sendBeacon because sendBeacon can't carry the Authorization header.
 * If the user is no longer authenticated the queue is dropped — never fire
 * unauthenticated beacons after logout.
 */
async function flush(useKeepalive = false): Promise<void> {
  if (queue.length === 0) return;
  const token = tokenStorage.getAccessToken();
  if (!token) {
    queue = [];
    return;
  }
  const events = queue.splice(0, 50);
  try {
    await fetch('/api/analytics/activity', {
      method: 'POST',
      keepalive: useKeepalive,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionId: getSessionId(), events }),
    });
  } catch {
    // Tracking is best-effort; dropped batches are acceptable.
  }
}

/** Emit the visible-time delta accumulated on the current page, if any. */
function emitLeaveDelta(): void {
  if (!currentPath) return;
  if (visibleSince !== null) {
    accumulatedMs += performance.now() - visibleSince;
    visibleSince = null;
  }
  const delta = Math.round(accumulatedMs);
  accumulatedMs = 0;
  if (delta < MIN_LEAVE_DELTA_MS) return;
  enqueue({
    type: 'page_leave',
    path: currentPath,
    durationMs: Math.min(delta, MAX_DURATION_MS),
  });
}

function onVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    emitLeaveDelta();
    void flush(true);
  } else if (currentPath) {
    visibleSince = performance.now();
  }
}

function onPageHide(): void {
  emitLeaveDelta();
  void flush(true);
}

export function startTracking(): void {
  if (listenersAttached) return;
  listenersAttached = true;
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
}

export function stopTracking(): void {
  if (!listenersAttached) return;
  listenersAttached = false;
  document.removeEventListener('visibilitychange', onVisibilityChange);
  window.removeEventListener('pagehide', onPageHide);
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
}

/**
 * Record a navigation. `locationKey` is React Router's location.key — used to
 * dedupe StrictMode double-fires of the tracking effect.
 */
export function trackPageView(rawPathname: string, locationKey: string): void {
  if (locationKey === lastLocationKey) return;
  lastLocationKey = locationKey;

  // Close out the previous page regardless of where we navigated to.
  emitLeaveDelta();

  if (!isTrackablePath(rawPathname)) {
    currentPath = null;
    visibleSince = null;
    return;
  }

  const previousPath = currentPath;
  const path = normalizePath(rawPathname);
  currentPath = path;
  visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
  accumulatedMs = 0;

  enqueue({
    type: 'page_view',
    path,
    referrer: previousPath ?? (document.referrer.slice(0, 512) || undefined),
  });
}

/** Record a named interaction on the current page. */
export function trackInteraction(
  name: string,
  metadata?: Record<string, unknown>,
): void {
  if (!tokenStorage.getAccessToken()) return;
  if (!currentPath) return; // untracked page (e.g. /admin) or no view yet
  enqueue({ type: 'interaction', path: currentPath, name, metadata });
}
