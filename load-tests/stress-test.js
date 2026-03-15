import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Stress test — find the breaking point. NO AI calls.
// Usage: k6 run load-tests/stress-test.js

const BASE_URL = 'https://www.archeticto.com/api';
const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 300 },
    { duration: '1m', target: 500 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(99)<5000'],
    errors: ['rate<0.3'],
  },
};

export default function () {
  const endpoints = [
    { url: '/credits/plans', weight: 30 },
    { url: '/gallery?page=1&limit=12', weight: 25 },
    { url: '/templates', weight: 25 },
    { url: '/gallery?page=2&limit=12', weight: 10 },
    { url: '/credits/plans', weight: 10 },
  ];

  let random = Math.random() * 100;
  let selected = endpoints[0];
  for (const ep of endpoints) {
    random -= ep.weight;
    if (random <= 0) { selected = ep; break; }
  }

  const res = http.get(`${BASE_URL}${selected.url}`);

  const success = check(res, {
    'not server error': (r) => r.status < 500,
    'response received': (r) => r.status !== 0,
  });

  if (!success) errorRate.add(1);

  sleep(Math.random() * 0.5 + 0.2);
}
