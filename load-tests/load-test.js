import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import exec from 'k6/execution';

// ─── Production Load Test ───────────────────────────────────────────
// Tests DB + server performance ONLY — NO Claude/AI calls
// Usage: k6 run -e TEST_EMAIL=you@test.com -e TEST_PASSWORD=pass load-tests/load-test.js
// ─────────────────────────────────────────────────────────────────────

const BASE_URL = 'https://www.archeticto.com/api';
const FRONTEND_URL = 'https://www.archeticto.com';
const TEST_EMAIL = __ENV.TEST_EMAIL || '';
const TEST_PASSWORD = __ENV.TEST_PASSWORD || '';

const errorRate = new Rate('errors');
const apiDuration = new Trend('api_duration');

export const options = {
  scenarios: {
    // 1. Public pages — unauthenticated spike (blog/landing/pricing visitors)
    public_spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50 },
        { duration: '1m', target: 100 },
        { duration: '2m', target: 100 },
        { duration: '30s', target: 200 },   // HN/Reddit spike
        { duration: '1m', target: 200 },
        { duration: '30s', target: 0 },
      ],
      tags: { test_type: 'public_spike' },
    },

    // 2. Authenticated users — dashboard, sessions list, credits (NO AI calls)
    auth_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 },
        { duration: '2m', target: 30 },
        { duration: '1m', target: 30 },
        { duration: '30s', target: 0 },
      ],
      startTime: '5m',
      tags: { test_type: 'auth_load' },
    },
  },

  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
    errors: ['rate<0.1'],
  },
};

// ─── Helpers ────────────────────────────────────────────────────────
function authHeaders(token) {
  return { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };
}

function login() {
  if (!TEST_EMAIL || !TEST_PASSWORD) return null;
  const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  }), { headers: { 'Content-Type': 'application/json' } });

  if (res.status === 200 || res.status === 201) {
    try {
      return JSON.parse(res.body).accessToken;
    } catch (e) { return null; }
  }
  return null;
}

// ─── Main ───────────────────────────────────────────────────────────
export default function () {
  const scenario = exec.scenario.name;
  if (scenario === 'auth_load') {
    authenticatedTest();
  } else {
    publicPagesTest();
  }
}

// ─── Public Pages (no auth, no AI) ──────────────────────────────────
function publicPagesTest() {
  group('Public - Frontend', () => {
    const res = http.get(FRONTEND_URL);
    check(res, { 'landing page': (r) => r.status === 200 }) || errorRate.add(1);
    apiDuration.add(res.timings.duration);
  });

  sleep(0.3);

  group('Public - API', () => {
    // Plans (pricing page)
    const plans = http.get(`${BASE_URL}/credits/plans`);
    check(plans, {
      'plans OK': (r) => r.status === 200,
      'plans < 1s': (r) => r.timings.duration < 1000,
    }) || errorRate.add(1);
    apiDuration.add(plans.timings.duration);

    sleep(0.3);

    // Gallery
    const gallery = http.get(`${BASE_URL}/gallery?page=1&limit=12`);
    check(gallery, {
      'gallery OK': (r) => r.status === 200,
      'gallery < 1.5s': (r) => r.timings.duration < 1500,
    }) || errorRate.add(1);
    apiDuration.add(gallery.timings.duration);

    sleep(0.3);

    // Templates
    const templates = http.get(`${BASE_URL}/templates`);
    check(templates, {
      'templates OK': (r) => r.status === 200,
    }) || errorRate.add(1);
    apiDuration.add(templates.timings.duration);
  });

  sleep(Math.random() * 2 + 1);
}

// ─── Authenticated (DB-only, NO AI/streaming) ───────────────────────
function authenticatedTest() {
  const token = login();
  if (!token) {
    // If no credentials provided, fall back to public test
    publicPagesTest();
    return;
  }

  const headers = authHeaders(token);

  group('Auth - Profile & Credits', () => {
    const profile = http.get(`${BASE_URL}/auth/me`, headers);
    check(profile, {
      'profile OK': (r) => r.status === 200,
      'profile < 500ms': (r) => r.timings.duration < 500,
    }) || errorRate.add(1);
    apiDuration.add(profile.timings.duration);

    sleep(0.3);

    const credits = http.get(`${BASE_URL}/credits/balance`, headers);
    check(credits, {
      'credits OK': (r) => r.status === 200,
    }) || errorRate.add(1);
    apiDuration.add(credits.timings.duration);
  });

  sleep(0.5);

  group('Auth - Sessions List', () => {
    const sessions = http.get(`${BASE_URL}/chat/sessions`, headers);
    check(sessions, {
      'sessions OK': (r) => r.status === 200,
      'sessions < 1s': (r) => r.timings.duration < 1000,
    }) || errorRate.add(1);
    apiDuration.add(sessions.timings.duration);
  });

  sleep(0.5);

  group('Auth - Subscription', () => {
    const sub = http.get(`${BASE_URL}/subscription`, headers);
    check(sub, {
      'subscription OK': (r) => r.status === 200 || r.status === 404,
    }) || errorRate.add(1);
    apiDuration.add(sub.timings.duration);
  });

  sleep(Math.random() * 2 + 1);
}
