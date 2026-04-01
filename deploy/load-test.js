// k6 load test script
// Install: brew install k6 (or download from https://k6.io)
// Run: k6 run deploy/load-test.js
// With env: k6 run -e BASE_URL=https://your-domain.com deploy/load-test.js

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '30s', target: 20 },   // Ramp up to 20 users
    { duration: '1m', target: 50 },     // Stay at 50 users
    { duration: '30s', target: 100 },   // Peak at 100 users
    { duration: '1m', target: 100 },    // Hold peak
    { duration: '30s', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],   // 95% of requests under 500ms
    http_req_failed: ['rate<0.05'],     // Error rate under 5%
  },
};

export default function () {
  // Health check
  const healthRes = http.get(`${BASE_URL}/api/health`);
  check(healthRes, {
    'health status is 200': (r) => r.status === 200,
    'health response has status ok': (r) => {
      const body = JSON.parse(r.body);
      return body.status === 'ok';
    },
  });

  // Landing page
  const landingRes = http.get(`${BASE_URL}/`);
  check(landingRes, {
    'landing page loads': (r) => r.status === 200,
  });

  // Gallery (public)
  const galleryRes = http.get(`${BASE_URL}/api/gallery?page=1&limit=10`);
  check(galleryRes, {
    'gallery responds': (r) => r.status === 200 || r.status === 401,
  });

  // Templates (public)
  const templatesRes = http.get(`${BASE_URL}/api/templates`);
  check(templatesRes, {
    'templates responds': (r) => r.status === 200 || r.status === 401,
  });

  sleep(1);
}
