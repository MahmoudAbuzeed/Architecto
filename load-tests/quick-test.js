import http from 'k6/http';
import { check, sleep } from 'k6';

// Quick 1-minute production test — NO AI/Claude calls
// Usage: k6 run load-tests/quick-test.js

const BASE_URL = 'https://www.archeticto.com/api';

export const options = {
  stages: [
    { duration: '15s', target: 10 },
    { duration: '30s', target: 30 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
  },
};

export default function () {
  const endpoints = [
    '/credits/plans',
    '/gallery?page=1&limit=12',
    '/templates',
  ];

  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(`${BASE_URL}${endpoint}`);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 2s': (r) => r.timings.duration < 2000,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  sleep(Math.random() * 1 + 0.5);
}
