import type { TopicConfig } from './topics.config';

export const PWA_TOPICS: TopicConfig[] = [
  {
    slug: 'pwa-what-is-pwa',
    title: 'What is a PWA?',
    description:
      'Understand progressive web apps — installability, reliability, and capability beyond traditional websites.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the three pillars of PWAs: capable, reliable, installable',
      'List the differences between PWA, native app, and website',
      'Describe the PWA user journey: discover → engage → install',
      'Use Lighthouse to audit PWA readiness',
      'Identify successful PWA case studies (Twitter Lite, Starbucks)',
    ],
  },
  {
    slug: 'pwa-service-workers',
    title: 'Service Workers',
    description:
      'Master service workers — the heart of PWAs that enable offline functionality and background processing.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the service worker lifecycle: install, activate, fetch',
      'Register a service worker correctly',
      'Intercept fetch events and serve cached responses',
      'Handle service worker updates and skip waiting',
      'Debug service workers in Chrome DevTools Application panel',
    ],
  },
  {
    slug: 'pwa-web-app-manifest',
    title: 'Web App Manifest',
    description:
      'Make your web app installable with a well-configured manifest — icons, display modes, and theme colors.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write a complete web app manifest.json',
      'Configure display modes: standalone, fullscreen, minimal-ui',
      'Add app icons in all required sizes',
      'Set theme_color and background_color',
      'Test the install prompt and A2HS (Add to Home Screen) flow',
    ],
  },
  {
    slug: 'pwa-caching-strategies',
    title: 'Caching Strategies with Workbox',
    description:
      'Implement Cache First, Network First, Stale-While-Revalidate, and other caching strategies with Workbox.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choose the right caching strategy for each resource type',
      'Implement Cache First for static assets',
      'Apply Network First with cache fallback for API calls',
      'Use Stale-While-Revalidate for semi-fresh content',
      'Configure Workbox in a React or Vue application',
    ],
  },
  {
    slug: 'pwa-offline-first',
    title: 'Offline-First Design',
    description:
      'Design applications that work without internet — sync strategies, conflict resolution, and offline UX.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design the offline user experience (status, queued actions, sync)',
      'Use IndexedDB for local data persistence',
      'Implement optimistic updates that sync when online',
      'Handle background sync for deferred actions',
      'Test offline behavior with Chrome DevTools network throttling',
    ],
  },
  {
    slug: 'pwa-push-notifications',
    title: 'Push Notifications',
    description:
      'Send push notifications to engaged users even when your app is not open.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement the Web Push API with VAPID keys',
      "Request notification permission correctly (don't ask immediately)",
      'Send push notifications from a Node.js backend (web-push)',
      'Display rich notifications with action buttons',
      'Handle notification click events in the service worker',
    ],
  },
  {
    slug: 'pwa-background-sync',
    title: 'Background Sync & Periodic Sync',
    description:
      'Defer actions until connectivity returns using Background Sync and schedule periodic background tasks.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Register background sync events for deferred tasks',
      'Queue failed API calls and replay them when online',
      'Implement Periodic Background Sync for data refresh',
      'Handle sync errors and retry strategies',
      'Understand browser support and fallback patterns',
    ],
  },
  {
    slug: 'pwa-performance',
    title: 'PWA Performance Optimization',
    description:
      'Optimize your PWA for fast loading, smooth animations, and excellent Core Web Vitals.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Precache critical assets during service worker install',
      'Implement app shell architecture for instant loads',
      'Optimize images and fonts for mobile networks',
      'Use streaming responses for faster perceived performance',
      'Achieve 90+ Lighthouse performance score',
    ],
  },
  {
    slug: 'pwa-native-apis',
    title: 'Web APIs & Native Capabilities',
    description:
      'Access device hardware and OS features from the web — camera, geolocation, contacts, file system.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Access the camera and microphone with MediaDevices API',
      'Use the Geolocation API for location-aware features',
      'Access the file system with the File System Access API',
      'Use the Web Share API for native share sheets',
      'Implement clipboard, vibration, and battery APIs',
    ],
  },
  {
    slug: 'pwa-deployment',
    title: 'PWA Deployment & App Store Distribution',
    description:
      'Deploy PWAs and optionally submit them to app stores using PWABuilder and Bubblewrap.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Deploy a PWA to production with the right headers',
      'Submit a PWA to Google Play using TWA (Trusted Web Activity)',
      'Submit to Microsoft Store via PWABuilder',
      'Handle iOS Safari PWA limitations',
      "Set up a PWA update strategy that doesn't break users",
    ],
  },
  {
    slug: 'pwa-testing',
    title: 'PWA Testing & Auditing',
    description:
      'Test service workers, offline functionality, and PWA compliance with automated and manual strategies.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test service workers with Jest and service worker mock',
      'Test offline scenarios with Playwright network interception',
      'Audit PWA compliance with Lighthouse',
      'Test on real devices across Android and iOS',
      'Monitor PWA install rates and engagement metrics',
    ],
  },
  {
    slug: 'pwa-storage-quota-management',
    title: 'Storage Quota & Eviction Management',
    description:
      'Manage browser storage budgets across Cache API and IndexedDB, and defend against silent eviction under storage pressure.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Query available and used storage with the StorageManager estimate() API',
      'Request durable storage with navigator.storage.persist() to avoid best-effort eviction',
      "Explain the browser's LRU eviction policy and per-origin quota limits",
      'Implement cache expiration and size caps with Workbox ExpirationPlugin',
      'Detect and recover from QuotaExceededError when writing to IndexedDB or Cache API',
    ],
  },
  {
    slug: 'pwa-security-model',
    title: 'PWA Security & Origin Isolation',
    description:
      'Understand the secure-context requirements, origin-scoping, and threat model that govern service workers and PWA storage.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain why service workers require HTTPS and a secure context',
      'Describe how service worker scope and the same-origin policy isolate storage and fetch interception',
      'Mitigate cache-poisoning and stale-response risks with cache versioning and integrity checks',
      'Apply a Content-Security-Policy and Subresource Integrity to precached assets',
      'Identify the attack surface of an installed PWA versus a sandboxed native app',
    ],
  },
];
