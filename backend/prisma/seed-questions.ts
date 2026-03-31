import { LearnCategory, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface QuestionData {
  slug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  interviewCategory: LearnCategory;
  estimatedMinutes: number;
  keyTopics: string[];
  interviewerNotes: string;
}

// ─── Easy Questions ──────────────────────────────────────────────────

const EASY_QUESTIONS: QuestionData[] = [
  {
    slug: 'url-shortener',
    title: 'Design a URL Shortener',
    description:
      'Design a service like bit.ly that takes long URLs and creates short, unique aliases. The system should handle redirects, analytics, and custom aliases.',
    difficulty: 'easy',
    category: 'Web Services',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 35,
    keyTopics: ['Hashing', 'Database design', 'Read-heavy system', 'Caching', 'Analytics'],
    interviewerNotes:
      'Probe for: encoding scheme (base62/hash), collision handling, read-heavy optimizations, cache strategy, TTL/expiration, analytics tracking, custom aliases, database choice.',
  },
  {
    slug: 'paste-bin',
    title: 'Design a Pastebin',
    description:
      'Design a text-sharing service like Pastebin where users can store and share plain text. Support expiration, syntax highlighting, and access control.',
    difficulty: 'easy',
    category: 'Web Services',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['Object storage', 'CDN', 'Expiration', 'Access control'],
    interviewerNotes:
      'Probe for: storage strategy (DB vs object storage), unique ID generation, expiration cleanup, read-heavy optimizations, privacy modes.',
  },
  {
    slug: 'rate-limiter',
    title: 'Design a Rate Limiter',
    description:
      'Design a distributed rate limiting service that can handle millions of requests per second across multiple servers. Support different rate limiting strategies.',
    difficulty: 'easy',
    category: 'Infrastructure',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['Token bucket', 'Sliding window', 'Distributed systems', 'Redis'],
    interviewerNotes:
      'Probe for: algorithm choice (token bucket, sliding window, fixed window), distributed coordination, race conditions, Redis usage, edge cases.',
  },
  {
    slug: 'key-value-store',
    title: 'Design a Key-Value Store',
    description:
      'Design a distributed key-value store like Redis or DynamoDB. Support basic CRUD operations with high availability and partition tolerance.',
    difficulty: 'easy',
    category: 'Databases',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 35,
    keyTopics: ['Consistent hashing', 'Replication', 'Partitioning', 'CAP theorem'],
    interviewerNotes:
      'Probe for: partitioning strategy, replication factor, consistency model, conflict resolution, failure handling.',
  },
  {
    slug: 'tinyurl-service',
    title: 'Design TinyURL',
    description:
      'Design a scalable URL shortening service that converts long URLs to short codes and redirects users. Handle high read traffic and analytics.',
    difficulty: 'easy',
    category: 'Web Services',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['Base62 encoding', 'Database design', 'Caching', 'Load balancing'],
    interviewerNotes:
      'Probe for: ID generation strategy, collision handling, cache invalidation, analytics collection, custom short codes.',
  },
  {
    slug: 'parking-lot',
    title: 'Design a Parking Lot System',
    description:
      'Design a parking lot management system that handles vehicle entry/exit, spot allocation, fee calculation, and capacity tracking.',
    difficulty: 'easy',
    category: 'Object-Oriented Design',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['OOP design', 'State management', 'Algorithms', 'Database schema'],
    interviewerNotes:
      'Probe for: class hierarchy (Vehicle types), spot allocation algorithm, fee calculation logic, concurrency handling, capacity monitoring.',
  },
  {
    slug: 'task-scheduler',
    title: 'Design a Task Scheduler',
    description:
      'Design a distributed task scheduling system that executes jobs at specified times, handles retries, and monitors execution.',
    difficulty: 'easy',
    category: 'Infrastructure',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 35,
    keyTopics: ['Priority queues', 'Distributed timing', 'Failure handling', 'Idempotency'],
    interviewerNotes:
      'Probe for: time-based triggering mechanism, distributed coordination, retry strategies, dead letter queue, execution monitoring.',
  },
  {
    slug: 'image-hosting',
    title: 'Design an Image Hosting Service',
    description:
      'Design a service like Imgur for uploading, storing, and serving images with thumbnails, CDN delivery, and basic analytics.',
    difficulty: 'easy',
    category: 'Media & Storage',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['Object storage', 'CDN', 'Image processing', 'Metadata'],
    interviewerNotes:
      'Probe for: storage choice (S3), thumbnail generation, CDN strategy, image formats/compression, metadata storage, upload optimization.',
  },
  {
    slug: 'vending-machine',
    title: 'Design a Vending Machine System',
    description:
      'Design a vending machine system that handles product selection, payment processing, inventory tracking, and change dispensing.',
    difficulty: 'easy',
    category: 'Object-Oriented Design',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['State machine', 'OOP', 'Transaction handling', 'Inventory'],
    interviewerNotes:
      'Probe for: state machine design, payment handling, inventory management, change calculation, concurrent access, error handling.',
  },
  {
    slug: 'hotel-reservation',
    title: 'Design a Hotel Reservation System',
    description:
      'Design a simple hotel room booking system with room availability, reservations, check-in/check-out, and basic pricing.',
    difficulty: 'easy',
    category: 'E-Commerce',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['Availability', 'Booking', 'Calendar', 'Pricing'],
    interviewerNotes:
      'Probe for: room availability checking, double booking prevention, date range queries, pricing calculation, cancellation handling.',
  },
  {
    slug: 'api-gateway',
    title: 'Design an API Gateway',
    description:
      'Design an API gateway that routes requests to microservices, handles authentication, rate limiting, and request/response transformation.',
    difficulty: 'easy',
    category: 'Infrastructure',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 35,
    keyTopics: ['Routing', 'Authentication', 'Rate limiting', 'Load balancing'],
    interviewerNotes:
      'Probe for: routing strategies, auth integration, rate limiting per client, circuit breaker, request/response transformation, caching.',
  },
  {
    slug: 'file-storage',
    title: 'Design a File Storage Service',
    description:
      'Design a basic file storage service like Dropbox or Box for uploading, storing, and downloading files with folder organization.',
    difficulty: 'easy',
    category: 'Storage & Sync',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 30,
    keyTopics: ['File metadata', 'Chunking', 'Storage', 'API design'],
    interviewerNotes:
      'Probe for: file chunking for large uploads, metadata storage, folder hierarchy, deduplication basics, access control, download resumption.',
  },
];

// ─── Medium Questions ────────────────────────────────────────────────

const MEDIUM_QUESTIONS: QuestionData[] = [
  {
    slug: 'twitter',
    title: 'Design Twitter',
    description:
      'Design a social media platform where users can post tweets, follow others, and see a personalized timeline. Handle millions of users and high write throughput.',
    difficulty: 'medium',
    category: 'Social Media',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Fan-out', 'Timeline generation', 'Caching', 'Message queues', 'Database sharding'],
    interviewerNotes:
      'Probe for: fan-out on write vs read, celebrity problem, timeline caching, tweet storage, search, trending topics, notification system.',
  },
  {
    slug: 'instagram',
    title: 'Design Instagram',
    description:
      'Design a photo-sharing social network. Handle image uploads, news feed generation, stories, and real-time notifications at scale.',
    difficulty: 'medium',
    category: 'Social Media',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['CDN', 'Image processing', 'Feed generation', 'Object storage', 'Caching'],
    interviewerNotes:
      'Probe for: image storage and CDN, feed generation strategy, image processing pipeline, stories TTL, notification system.',
  },
  {
    slug: 'uber',
    title: 'Design Uber/Lyft',
    description:
      'Design a ride-sharing platform that matches riders with drivers in real-time, handles surge pricing, and provides ETA calculations.',
    difficulty: 'medium',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Geospatial indexing', 'Real-time matching', 'Surge pricing', 'ETA', 'WebSockets'],
    interviewerNotes:
      'Probe for: location tracking, geospatial indexing (quadtree/geohash), matching algorithm, surge pricing logic, trip lifecycle, payment integration.',
  },
  {
    slug: 'chat-system',
    title: 'Design WhatsApp / Messenger',
    description:
      'Design a real-time messaging system supporting 1:1 and group chats, message delivery guarantees, read receipts, and end-to-end encryption.',
    difficulty: 'medium',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['WebSockets', 'Message ordering', 'Delivery guarantees', 'E2E encryption', 'Presence'],
    interviewerNotes:
      'Probe for: connection management (WebSocket/SSE), message ordering, delivery guarantees (at-least-once), group chat fan-out, offline message queue, encryption approach.',
  },
  {
    slug: 'notification-system',
    title: 'Design a Notification System',
    description:
      'Design a notification system supporting push, email, SMS, and in-app notifications with prioritization, deduplication, and rate limiting.',
    difficulty: 'medium',
    category: 'Infrastructure',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['Message queues', 'Priority handling', 'Rate limiting', 'Template engine', 'Multi-channel'],
    interviewerNotes:
      'Probe for: event-driven architecture, priority queue, deduplication, user preferences, rate limiting per channel, retry/DLQ, template system.',
  },
  {
    slug: 'web-crawler',
    title: 'Design a Web Crawler',
    description:
      'Design a distributed web crawler that can crawl billions of pages, handle politeness policies, and detect duplicate content.',
    difficulty: 'medium',
    category: 'Data Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['URL frontier', 'Distributed crawling', 'Politeness', 'Deduplication', 'Robots.txt'],
    interviewerNotes:
      'Probe for: URL frontier management, crawl prioritization, politeness/robots.txt, content dedup (simhash), distributed coordination, storage.',
  },
  {
    slug: 'search-engine',
    title: 'Design a Search Engine',
    description:
      'Design a web search engine or product search system with indexing, ranking, autocomplete, and spell correction.',
    difficulty: 'medium',
    category: 'Data Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Inverted index', 'Ranking (TF-IDF/BM25)', 'Autocomplete', 'Spell correction', 'Sharding'],
    interviewerNotes:
      'Probe for: crawling/indexing pipeline, inverted index structure, ranking algorithm, query processing, autocomplete trie, spell correction, scaling indexing.',
  },
  {
    slug: 'e-commerce',
    title: 'Design an E-Commerce Platform',
    description:
      'Design an e-commerce system like Amazon with product catalog, shopping cart, checkout, inventory management, and order processing.',
    difficulty: 'medium',
    category: 'E-Commerce',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Inventory management', 'Cart', 'Payment', 'Order processing', 'Microservices'],
    interviewerNotes:
      'Probe for: catalog service, inventory reservations, cart persistence, payment flow (saga), order lifecycle, search, recommendation engine basics.',
  },
  {
    slug: 'ticketmaster',
    title: 'Design Ticketmaster',
    description:
      'Design a ticket booking system for concerts and events. Handle high concurrency, seat selection, payment processing, and ticket delivery.',
    difficulty: 'medium',
    category: 'E-Commerce',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Concurrency control', 'Seat locking', 'Payment', 'Queuing', 'High availability'],
    interviewerNotes:
      'Probe for: seat locking mechanism, race condition handling, payment integration, queue system for high demand, ticket generation, cancellation handling.',
  },
  {
    slug: 'linkedin',
    title: 'Design LinkedIn',
    description:
      'Design a professional networking platform with profiles, connections, job postings, news feed, and messaging.',
    difficulty: 'medium',
    category: 'Social Media',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Graph database', 'Feed generation', 'Search', 'Recommendations', 'Messaging'],
    interviewerNotes:
      'Probe for: connection graph storage, degrees of separation, feed generation, job recommendation algorithm, profile search, messaging infrastructure.',
  },
  {
    slug: 'netflix',
    title: 'Design Netflix',
    description:
      'Design a video streaming platform with content delivery, personalized recommendations, viewing history, and multi-device support.',
    difficulty: 'medium',
    category: 'Media & Streaming',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['CDN', 'Adaptive streaming', 'Recommendations', 'DRM', 'Analytics'],
    interviewerNotes:
      'Probe for: CDN strategy, adaptive bitrate streaming, recommendation engine, content metadata, viewing history, DRM, multi-device sync.',
  },
  {
    slug: 'yelp',
    title: 'Design Yelp',
    description:
      'Design a local business review platform with location-based search, reviews, ratings, and business profiles.',
    difficulty: 'medium',
    category: 'Geospatial',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['Geospatial search', 'Indexing', 'Aggregation', 'Caching', 'Spam detection'],
    interviewerNotes:
      'Probe for: geospatial indexing (quadtree/geohash), nearby business search, rating aggregation, review spam detection, caching strategy.',
  },
  {
    slug: 'reddit',
    title: 'Design Reddit',
    description:
      'Design a social news aggregation platform with subreddits, voting, comments, and trending content algorithms.',
    difficulty: 'medium',
    category: 'Social Media',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Voting system', 'Ranking algorithm', 'Comments tree', 'Caching', 'Moderation'],
    interviewerNotes:
      'Probe for: upvote/downvote scoring algorithm, hot/top/new sorting, comment tree structure, subreddit isolation, content moderation, cache invalidation.',
  },
  {
    slug: 'food-delivery',
    title: 'Design DoorDash / Uber Eats',
    description:
      'Design a food delivery platform connecting restaurants, delivery drivers, and customers with real-time tracking and order management.',
    difficulty: 'medium',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Order matching', 'Real-time tracking', 'Geospatial', 'Payment', 'Routing'],
    interviewerNotes:
      'Probe for: order matching algorithm, driver location tracking, ETA calculation, payment flow, order lifecycle, restaurant menu caching.',
  },
  {
    slug: 'calendar-scheduling',
    title: 'Design Google Calendar / Calendly',
    description:
      'Design a calendar and scheduling system with event creation, invitations, reminders, recurring events, and availability checking.',
    difficulty: 'medium',
    category: 'Productivity',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['Event storage', 'Recurring events', 'Conflict detection', 'Notifications', 'Timezones'],
    interviewerNotes:
      'Probe for: event storage schema, recurring event expansion, timezone handling, conflict detection, invitation flow, reminder system.',
  },
  {
    slug: 'video-conferencing',
    title: 'Design Zoom',
    description:
      'Design a video conferencing platform with real-time video/audio, screen sharing, recording, and meeting management.',
    difficulty: 'medium',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['WebRTC', 'Signaling', 'Media servers', 'Recording', 'Scalability'],
    interviewerNotes:
      'Probe for: WebRTC signaling, SFU vs MCU architecture, screen sharing, recording storage, bandwidth adaptation, participant limits.',
  },
  {
    slug: 'online-judge',
    title: 'Design LeetCode / Online Judge',
    description:
      'Design an online coding platform that allows users to submit code, runs test cases, and provides instant feedback.',
    difficulty: 'medium',
    category: 'Developer Tools',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['Code execution', 'Sandboxing', 'Queue', 'Security', 'Leaderboard'],
    interviewerNotes:
      'Probe for: code execution sandboxing, language support, test case evaluation, time/memory limits, queue management, security concerns, leaderboard.',
  },
  {
    slug: 'music-streaming',
    title: 'Design Apple Music / Pandora',
    description:
      'Design a music streaming service with playlists, recommendations, offline mode, and social features.',
    difficulty: 'medium',
    category: 'Media & Streaming',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 45,
    keyTopics: ['Audio streaming', 'Recommendations', 'Offline sync', 'Licensing', 'Playlists'],
    interviewerNotes:
      'Probe for: audio streaming protocol, recommendation algorithm, offline download management, DRM/licensing, playlist storage, social features.',
  },
  {
    slug: 'content-moderation',
    title: 'Design a Content Moderation System',
    description:
      'Design a content moderation system that detects and flags inappropriate content (text, images, videos) at scale.',
    difficulty: 'medium',
    category: 'Machine Learning',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['ML models', 'Queue processing', 'Human review', 'Appeals', 'Real-time'],
    interviewerNotes:
      'Probe for: ML pipeline, image/video analysis, queue management, human review workflow, appeal system, false positive handling, real-time vs batch.',
  },
  {
    slug: 'news-feed',
    title: 'Design a News Feed Aggregator',
    description:
      'Design a news feed aggregator like Feedly that collects, indexes, and ranks articles from multiple sources with personalization.',
    difficulty: 'medium',
    category: 'Data Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 40,
    keyTopics: ['RSS parsing', 'Deduplication', 'Ranking', 'Personalization', 'Caching'],
    interviewerNotes:
      'Probe for: RSS/feed parsing, content deduplication, article ranking, personalization algorithm, update frequency, caching strategy.',
  },
  {
    slug: 'poll-system',
    title: 'Design a Polling System',
    description:
      'Design a real-time polling system where users can create polls, vote, and see live results with authentication and analytics.',
    difficulty: 'medium',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 35,
    keyTopics: ['Real-time updates', 'Vote aggregation', 'Duplicate prevention', 'Analytics'],
    interviewerNotes:
      'Probe for: vote storage and aggregation, duplicate vote prevention, real-time result updates (WebSocket/SSE), poll expiration, analytics.',
  },
];

// ─── Hard Questions ──────────────────────────────────────────────────

const HARD_QUESTIONS: QuestionData[] = [
  {
    slug: 'youtube',
    title: 'Design YouTube',
    description:
      'Design a video streaming platform handling uploads, transcoding, adaptive bitrate streaming, recommendations, and content delivery at global scale.',
    difficulty: 'hard',
    category: 'Media & Streaming',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Video transcoding', 'CDN', 'Adaptive bitrate', 'Recommendation engine', 'DAG processing'],
    interviewerNotes:
      'Probe for: upload pipeline (chunked upload), transcoding DAG, CDN architecture, adaptive bitrate streaming (HLS/DASH), recommendation system, comment/like system, content moderation.',
  },
  {
    slug: 'google-maps',
    title: 'Design Google Maps',
    description:
      'Design a navigation and mapping service with routing, real-time traffic, ETA calculations, and location search.',
    difficulty: 'hard',
    category: 'Geospatial',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Graph algorithms', 'Geospatial indexing', 'Real-time traffic', 'Tile rendering', 'ETA'],
    interviewerNotes:
      'Probe for: road network graph (Dijkstra/A*), map tile serving, real-time traffic data integration, ETA prediction, place search, offline maps.',
  },
  {
    slug: 'google-drive',
    title: 'Design Google Drive / Dropbox',
    description:
      'Design a cloud file storage and sync service supporting real-time sync, file versioning, sharing, and collaboration.',
    difficulty: 'hard',
    category: 'Storage & Sync',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['File sync', 'Block-level dedup', 'Conflict resolution', 'Versioning', 'Metadata DB'],
    interviewerNotes:
      'Probe for: block-level chunking and dedup, sync protocol, conflict resolution, metadata service, notification system, sharing/permissions, versioning.',
  },
  {
    slug: 'distributed-message-queue',
    title: 'Design a Distributed Message Queue',
    description:
      'Design a distributed message queue like Kafka supporting topics, partitions, consumer groups, ordering guarantees, and exactly-once semantics.',
    difficulty: 'hard',
    category: 'Infrastructure',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Partitioning', 'Replication', 'Consumer groups', 'Ordering', 'Exactly-once'],
    interviewerNotes:
      'Probe for: topic/partition model, replication for durability, consumer group coordination, ordering guarantees, exactly-once semantics, retention policies.',
  },
  {
    slug: 'stock-exchange',
    title: 'Design a Stock Exchange',
    description:
      'Design a stock trading platform with order matching, real-time price feeds, order book management, and regulatory compliance.',
    difficulty: 'hard',
    category: 'Financial Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Order matching', 'Low latency', 'Event sourcing', 'CQRS', 'Regulatory compliance'],
    interviewerNotes:
      'Probe for: order book data structure (price-time priority), matching engine, event sourcing for audit trail, market data distribution, latency requirements, circuit breakers.',
  },
  {
    slug: 'global-chat-infrastructure',
    title: 'Design Slack / Discord Infrastructure',
    description:
      'Design the infrastructure for a team communication platform with channels, threads, file sharing, search, and real-time presence across multiple regions.',
    difficulty: 'hard',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Multi-region', 'WebSockets at scale', 'Search', 'File storage', 'Presence'],
    interviewerNotes:
      'Probe for: multi-region WebSocket gateway, channel message fanout, thread model, search indexing (Elasticsearch), file storage, presence system, message retention.',
  },
  {
    slug: 'payment-system',
    title: 'Design a Payment Processing System',
    description:
      'Design a payment gateway like Stripe handling transactions, fraud detection, reconciliation, and multi-currency support.',
    difficulty: 'hard',
    category: 'Financial Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Distributed transactions', 'Idempotency', 'Fraud detection', 'PCI compliance', 'Reconciliation'],
    interviewerNotes:
      'Probe for: transaction lifecycle, idempotency keys, fraud detection (ML), ledger design, reconciliation, PCI compliance, webhook delivery.',
  },
  {
    slug: 'airbnb',
    title: 'Design Airbnb',
    description:
      'Design a vacation rental platform with property listings, search, booking, payments, reviews, and host/guest messaging.',
    difficulty: 'hard',
    category: 'E-Commerce',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Geospatial search', 'Availability calendar', 'Booking conflicts', 'Payment splits', 'Search ranking'],
    interviewerNotes:
      'Probe for: geospatial property search, calendar/availability management, booking conflict resolution, pricing/dynamic pricing, payment flow, review system, search ranking algorithm.',
  },
  {
    slug: 'spotify',
    title: 'Design Spotify',
    description:
      'Design a music streaming service with playback, playlists, recommendations, offline mode, and social features.',
    difficulty: 'hard',
    category: 'Media & Streaming',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Audio streaming', 'CDN', 'Caching', 'Recommendations', 'Offline sync'],
    interviewerNotes:
      'Probe for: audio streaming protocol, CDN and caching, recommendation engine, playlist storage, offline download management, licensing/DRM, social features.',
  },
  {
    slug: 'booking-com',
    title: 'Design Booking.com',
    description:
      'Design a hotel booking platform with search, availability, pricing, reservations, and integration with property management systems.',
    difficulty: 'hard',
    category: 'E-Commerce',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Inventory management', 'Dynamic pricing', 'Distributed transactions', 'Search', 'Caching'],
    interviewerNotes:
      'Probe for: inventory/availability management, room locking, dynamic pricing, search and filtering, booking confirmation flow, cancellation policies, PMS integration.',
  },
  {
    slug: 'github',
    title: 'Design GitHub',
    description:
      'Design a code hosting platform with Git repository management, pull requests, CI/CD, issue tracking, and collaboration features.',
    difficulty: 'hard',
    category: 'Developer Tools',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Git internals', 'Large file storage', 'Code search', 'Access control', 'Webhooks'],
    interviewerNotes:
      'Probe for: Git object storage, large repo handling, code search indexing, permission model, PR/merge workflow, CI/CD integration, webhook delivery.',
  },
  {
    slug: 'distributed-cache',
    title: 'Design a Distributed Cache',
    description:
      'Design a distributed caching system like Memcached or Redis with high availability, partitioning, and eviction policies.',
    difficulty: 'hard',
    category: 'Infrastructure',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Consistent hashing', 'Replication', 'Eviction policies', 'Hot keys', 'Failure recovery'],
    interviewerNotes:
      'Probe for: consistent hashing, replication strategy, eviction policies (LRU/LFU), hot key problem, cache coherence, failure detection and recovery.',
  },
  {
    slug: 'tiktok',
    title: 'Design TikTok',
    description:
      'Design a short-form video platform with video upload, processing, recommendation feed, likes, comments, and viral content discovery.',
    difficulty: 'hard',
    category: 'Social Media',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Video processing', 'Recommendation feed', 'CDN', 'Analytics', 'Viral detection'],
    interviewerNotes:
      'Probe for: video upload/encoding pipeline, recommendation algorithm (collaborative filtering), feed generation, like/comment system at scale, trending/viral detection, duet/stitch features.',
  },
  {
    slug: 'google-docs',
    title: 'Design Google Docs',
    description:
      'Design a collaborative document editing system supporting real-time co-editing, conflict resolution, version history, and commenting.',
    difficulty: 'hard',
    category: 'Real-time Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['OT/CRDT', 'Real-time sync', 'Conflict resolution', 'Version control', 'Presence'],
    interviewerNotes:
      'Probe for: operational transformation or CRDT, WebSocket architecture, conflict resolution, version history storage, cursor presence, comment threading.',
  },
  {
    slug: 'amazon-s3',
    title: 'Design Amazon S3',
    description:
      'Design a highly durable, scalable object storage service with versioning, access control, and multi-region replication.',
    difficulty: 'hard',
    category: 'Storage & Sync',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Object storage', 'Durability', 'Versioning', 'Replication', 'Access control'],
    interviewerNotes:
      'Probe for: object storage architecture, 11-nines durability, versioning, erasure coding vs replication, metadata management, cross-region replication, ACLs.',
  },
  {
    slug: 'recommendation-engine',
    title: 'Design a Recommendation Engine',
    description:
      'Design a recommendation system like Amazon product recommendations or Netflix movie suggestions using collaborative and content-based filtering.',
    difficulty: 'hard',
    category: 'Machine Learning',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Collaborative filtering', 'Content-based', 'Matrix factorization', 'Real-time', 'Cold start'],
    interviewerNotes:
      'Probe for: collaborative vs content-based filtering, matrix factorization, real-time vs batch, cold start problem, A/B testing, feature engineering.',
  },
  {
    slug: 'gaming-platform',
    title: 'Design a Multiplayer Gaming Platform',
    description:
      'Design a real-time multiplayer gaming platform like Steam or Epic Games with matchmaking, leaderboards, and low-latency networking.',
    difficulty: 'hard',
    category: 'Gaming',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Low latency', 'Matchmaking', 'State sync', 'Cheating prevention', 'Leaderboards'],
    interviewerNotes:
      'Probe for: low-latency networking (UDP vs TCP), game state synchronization, matchmaking algorithm, anti-cheat systems, leaderboard updates, lobby management.',
  },
  {
    slug: 'ad-platform',
    title: 'Design an Ad Serving Platform',
    description:
      'Design a real-time bidding and ad serving platform like Google Ads with targeting, budget management, and fraud detection.',
    difficulty: 'hard',
    category: 'Ad Tech',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Real-time bidding', 'Targeting', 'Budget pacing', 'Fraud detection', 'Analytics'],
    interviewerNotes:
      'Probe for: RTB auction mechanism, targeting algorithms, budget pacing, click fraud detection, impression tracking, conversion attribution.',
  },
  {
    slug: 'live-streaming',
    title: 'Design Twitch / Live Streaming',
    description:
      'Design a live streaming platform with ultra-low latency video, chat, subscriptions, and content discovery.',
    difficulty: 'hard',
    category: 'Media & Streaming',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Low-latency streaming', 'Chat at scale', 'Transcoding', 'CDN', 'Monetization'],
    interviewerNotes:
      'Probe for: low-latency streaming protocols (HLS vs LL-HLS vs WebRTC), chat system at scale, transcoding pipeline, CDN strategy, monetization (subs/bits), VOD storage.',
  },
  {
    slug: 'iot-platform',
    title: 'Design an IoT Platform',
    description:
      'Design an IoT platform that ingests data from millions of devices, processes telemetry, triggers alerts, and provides real-time dashboards.',
    difficulty: 'hard',
    category: 'IoT',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Time-series DB', 'Message ingestion', 'Device management', 'Alerting', 'Analytics'],
    interviewerNotes:
      'Probe for: time-series data storage, message ingestion at scale (MQTT/CoAP), device authentication/management, alert rules engine, real-time analytics.',
  },
  {
    slug: 'healthcare-platform',
    title: 'Design a Healthcare Records System',
    description:
      'Design a secure electronic health records (EHR) system with patient data, appointments, prescriptions, and HIPAA compliance.',
    difficulty: 'hard',
    category: 'Healthcare',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Security', 'Compliance', 'Data privacy', 'Audit logs', 'Interoperability'],
    interviewerNotes:
      'Probe for: HIPAA compliance, encryption at rest/transit, access control (RBAC), audit logging, data privacy, interoperability (HL7/FHIR), disaster recovery.',
  },
  {
    slug: 'fraud-detection',
    title: 'Design a Fraud Detection System',
    description:
      'Design a real-time fraud detection system for e-commerce or banking that analyzes transactions and flags suspicious activity.',
    difficulty: 'hard',
    category: 'Machine Learning',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Real-time ML', 'Anomaly detection', 'Rule engine', 'Graph analysis', 'False positives'],
    interviewerNotes:
      'Probe for: real-time ML inference, anomaly detection algorithms, rule engine, graph analysis (money mule networks), false positive handling, model retraining.',
  },
  {
    slug: 'supply-chain',
    title: 'Design a Supply Chain Management System',
    description:
      'Design a supply chain platform tracking inventory, shipments, warehouses, and logistics across multiple regions.',
    difficulty: 'hard',
    category: 'Enterprise',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Inventory tracking', 'Logistics', 'Forecasting', 'Multi-region', 'Analytics'],
    interviewerNotes:
      'Probe for: inventory management, warehouse management, shipment tracking, demand forecasting, multi-region coordination, vendor integration, analytics.',
  },
  {
    slug: 'blockchain',
    title: 'Design a Blockchain System',
    description:
      'Design a blockchain-based system with consensus mechanism, transaction validation, smart contracts, and distributed ledger.',
    difficulty: 'hard',
    category: 'Blockchain',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Consensus', 'Distributed ledger', 'Smart contracts', 'Transaction validation', 'Mining'],
    interviewerNotes:
      'Probe for: consensus mechanism (PoW/PoS), block structure, transaction validation, smart contract execution, mining/validators, fork resolution, scalability.',
  },
  {
    slug: 'trading-platform',
    title: 'Design a Cryptocurrency Exchange',
    description:
      'Design a cryptocurrency trading platform with order matching, wallet management, trading pairs, and security measures.',
    difficulty: 'hard',
    category: 'Financial Systems',
    interviewCategory: 'SYSTEM_DESIGN',
    estimatedMinutes: 50,
    keyTopics: ['Order matching', 'Wallet security', 'Trading engine', 'Liquidity', 'Compliance'],
    interviewerNotes:
      'Probe for: order matching engine, hot/cold wallet architecture, trading pairs, liquidity management, KYC/AML compliance, withdrawal limits, security measures.',
  },
];

// ─── Problem Solving: Easy ───────────────────────────────────────────

const PS_EASY_QUESTIONS: QuestionData[] = [
  {
    slug: 'ps-two-sum',
    title: 'Two Sum',
    description:
      'Given an array of integers and a target value, find two numbers that add up to the target. Return their indices and optimize for time complexity.',
    difficulty: 'easy',
    category: 'Arrays',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Hash maps', 'Array traversal', 'Time complexity', 'Space tradeoffs'],
    interviewerNotes:
      'Probe for: brute force vs hash map approach, handling duplicates, single-pass vs two-pass, edge cases (empty array, no solution), time/space complexity analysis.',
  },
  {
    slug: 'ps-valid-parentheses',
    title: 'Valid Parentheses',
    description:
      'Determine if a string containing bracket characters is valid. Every open bracket must have a corresponding close bracket in the correct order.',
    difficulty: 'easy',
    category: 'Stacks',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Stack', 'String parsing', 'Character matching', 'Edge cases'],
    interviewerNotes:
      'Probe for: stack-based approach, mapping open to close brackets, edge cases (empty string, single bracket, nested vs sequential), early termination optimization.',
  },
  {
    slug: 'ps-merge-sorted-arrays',
    title: 'Merge Two Sorted Arrays',
    description:
      'Merge two sorted integer arrays into a single sorted array. Optimize for in-place merging when one array has enough trailing space.',
    difficulty: 'easy',
    category: 'Arrays',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Two pointers', 'Sorting', 'In-place algorithms', 'Edge cases'],
    interviewerNotes:
      'Probe for: two-pointer technique, merging from the end for in-place, handling unequal lengths, empty arrays, time complexity O(m+n), stability of merge.',
  },
  {
    slug: 'ps-palindrome-check',
    title: 'Palindrome Check',
    description:
      'Determine whether a given string is a palindrome, considering only alphanumeric characters and ignoring cases. Handle various edge cases.',
    difficulty: 'easy',
    category: 'Strings',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Two pointers', 'String manipulation', 'Character filtering', 'Recursion'],
    interviewerNotes:
      'Probe for: two-pointer approach, character normalization, recursive vs iterative, Unicode handling, empty string edge case, follow-up with palindrome number.',
  },
  {
    slug: 'ps-fizzbuzz-variants',
    title: 'FizzBuzz Variants',
    description:
      'Implement FizzBuzz with extensible rules: given a set of divisor-label pairs, output the correct labels for numbers 1 to N. Design for easy rule addition.',
    difficulty: 'easy',
    category: 'Logic',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Modular arithmetic', 'Clean code', 'Extensibility', 'Design patterns'],
    interviewerNotes:
      'Probe for: extensible design (map of divisors to labels), order of rule evaluation, separation of concerns, testing strategy, follow-up with custom rule engine.',
  },
  {
    slug: 'ps-binary-search',
    title: 'Binary Search',
    description:
      'Implement binary search on a sorted array. Handle variations like finding the first/last occurrence, or searching in a rotated sorted array.',
    difficulty: 'easy',
    category: 'Search',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Binary search', 'Divide and conquer', 'Edge cases', 'Variants'],
    interviewerNotes:
      'Probe for: iterative vs recursive, off-by-one errors, finding boundaries (first/last occurrence), rotated array variant, time complexity proof, integer overflow in mid calculation.',
  },
  {
    slug: 'ps-anagram-detection',
    title: 'Anagram Detection',
    description:
      'Determine if two strings are anagrams of each other. Extend to find all anagram groups in a list of strings efficiently.',
    difficulty: 'easy',
    category: 'Strings',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 30,
    keyTopics: ['Hash maps', 'Sorting', 'Character frequency', 'Grouping'],
    interviewerNotes:
      'Probe for: sorting vs frequency count approach, Unicode/case handling, group anagrams using sorted key or frequency signature, time/space complexity comparison.',
  },
];

// ─── Problem Solving: Medium ────────────────────────────────────────

const PS_MEDIUM_QUESTIONS: QuestionData[] = [
  {
    slug: 'ps-lru-cache',
    title: 'LRU Cache Implementation',
    description:
      'Design and implement a Least Recently Used cache with O(1) get and put operations. Handle capacity limits and eviction policies.',
    difficulty: 'medium',
    category: 'Design',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 40,
    keyTopics: ['Hash map', 'Doubly linked list', 'Cache eviction', 'O(1) operations', 'Thread safety'],
    interviewerNotes:
      'Probe for: hash map + doubly linked list combination, node promotion on access, eviction from tail, capacity management, thread safety considerations, follow-up with LFU cache.',
  },
  {
    slug: 'ps-longest-substring',
    title: 'Longest Substring Without Repeating Characters',
    description:
      'Find the length of the longest substring without repeating characters. Optimize from brute force to sliding window approach.',
    difficulty: 'medium',
    category: 'Strings',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 35,
    keyTopics: ['Sliding window', 'Hash set', 'Two pointers', 'String processing'],
    interviewerNotes:
      'Probe for: sliding window technique, hash set for tracking characters, window shrinking strategy, handling edge cases (empty, all unique, all same), time complexity O(n).',
  },
  {
    slug: 'ps-word-break',
    title: 'Word Break',
    description:
      'Given a string and a dictionary of words, determine if the string can be segmented into space-separated dictionary words. Return all valid segmentations.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 40,
    keyTopics: ['Dynamic programming', 'Memoization', 'Backtracking', 'Trie optimization'],
    interviewerNotes:
      'Probe for: DP vs recursive approach, boolean DP table, backtracking for all solutions, memoization, trie optimization for dictionary lookup, time complexity analysis.',
  },
  {
    slug: 'ps-coin-change',
    title: 'Coin Change',
    description:
      'Given coin denominations and a target amount, find the minimum number of coins needed. Extend to count all possible combinations.',
    difficulty: 'medium',
    category: 'Dynamic Programming',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 35,
    keyTopics: ['Dynamic programming', 'BFS', 'Greedy pitfalls', 'Bottom-up vs top-down'],
    interviewerNotes:
      'Probe for: why greedy fails, bottom-up DP table construction, BFS alternative, tracking which coins to use, handling impossible cases, coin combinations variant.',
  },
  {
    slug: 'ps-course-schedule',
    title: 'Course Schedule',
    description:
      'Determine if you can finish all courses given prerequisite pairs. Detect cycles in a directed graph and find a valid course ordering.',
    difficulty: 'medium',
    category: 'Graphs',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 40,
    keyTopics: ['Topological sort', 'Cycle detection', 'DFS', 'BFS (Kahn\'s algorithm)'],
    interviewerNotes:
      'Probe for: graph representation (adjacency list), DFS with coloring for cycle detection, Kahn\'s algorithm (BFS), topological ordering, handling disconnected components.',
  },
  {
    slug: 'ps-kth-largest',
    title: 'Kth Largest Element',
    description:
      'Find the kth largest element in an unsorted array. Compare quickselect, heap, and sorting approaches with their tradeoffs.',
    difficulty: 'medium',
    category: 'Sorting',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 35,
    keyTopics: ['Quickselect', 'Min heap', 'Partitioning', 'Average vs worst case'],
    interviewerNotes:
      'Probe for: quickselect algorithm (O(n) average), min heap of size k, randomized pivot selection, worst case mitigation, streaming variant with heap, comparison of approaches.',
  },
  {
    slug: 'ps-rotate-matrix',
    title: 'Rotate Image (Matrix)',
    description:
      'Rotate an N x N matrix 90 degrees clockwise in-place. Extend to handle arbitrary rotation angles and rectangular matrices.',
    difficulty: 'medium',
    category: 'Arrays',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 35,
    keyTopics: ['Matrix manipulation', 'In-place transforms', 'Transpose', 'Layer-by-layer rotation'],
    interviewerNotes:
      'Probe for: transpose + reverse approach, layer-by-layer rotation, in-place constraint, 4-way swap, handling odd dimensions, extending to 180/270 degrees, rectangular matrix case.',
  },
];

// ─── Problem Solving: Hard ──────────────────────────────────────────

const PS_HARD_QUESTIONS: QuestionData[] = [
  {
    slug: 'ps-median-two-sorted',
    title: 'Median of Two Sorted Arrays',
    description:
      'Find the median of two sorted arrays in O(log(min(m,n))) time. Handle arrays of different sizes and edge cases with empty arrays.',
    difficulty: 'hard',
    category: 'Binary Search',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 45,
    keyTopics: ['Binary search', 'Partitioning', 'Edge cases', 'Complexity analysis'],
    interviewerNotes:
      'Probe for: binary search on smaller array, partition logic, handling even/odd total length, edge cases (empty array, single element), why O(log(min(m,n))) and not O(log(m+n)).',
  },
  {
    slug: 'ps-word-ladder',
    title: 'Word Ladder',
    description:
      'Find the shortest transformation sequence from a begin word to an end word, changing one letter at a time. Each intermediate word must exist in the dictionary.',
    difficulty: 'hard',
    category: 'Graphs',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 45,
    keyTopics: ['BFS', 'Graph modeling', 'Bidirectional search', 'Word patterns'],
    interviewerNotes:
      'Probe for: BFS for shortest path, graph construction (wildcard patterns), bidirectional BFS optimization, tracking the path, time/space complexity, handling large dictionaries.',
  },
  {
    slug: 'ps-regex-matching',
    title: 'Regular Expression Matching',
    description:
      'Implement regular expression matching supporting "." (any single character) and "*" (zero or more of preceding element). Handle full pattern matching.',
    difficulty: 'hard',
    category: 'Dynamic Programming',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 45,
    keyTopics: ['Dynamic programming', 'Recursion with memoization', 'State transitions', 'Pattern matching'],
    interviewerNotes:
      'Probe for: recursive approach with memoization, DP table construction, handling ".*" pattern, state transition logic for "*", base cases, NFA/DFA approach for bonus.',
  },
  {
    slug: 'ps-serialize-bst',
    title: 'Serialize and Deserialize BST',
    description:
      'Design an algorithm to serialize and deserialize a binary search tree. The serialization should be compact and allow reconstruction of the exact same tree.',
    difficulty: 'hard',
    category: 'Trees',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 45,
    keyTopics: ['Tree traversal', 'Pre-order', 'Range validation', 'Recursion'],
    interviewerNotes:
      'Probe for: pre-order vs level-order, using BST property for bounds during deserialize, handling duplicates, space optimization, follow-up with general binary tree.',
  },
  {
    slug: 'ps-merge-k-sorted-lists',
    title: 'Merge K Sorted Linked Lists',
    description:
      'Merge k sorted linked lists into one sorted list. Compare min-heap approach with divide-and-conquer merge. Analyze time and space complexity.',
    difficulty: 'hard',
    category: 'Linked Lists',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 40,
    keyTopics: ['Min heap', 'Divide and conquer', 'Linked list merge', 'O(n log k)'],
    interviewerNotes:
      'Probe for: min-heap of size k, heap operations for each node, divide-and-conquer (merge pairs), comparison of approaches, in-place vs extra space.',
  },
  {
    slug: 'ps-trapping-rain-water',
    title: 'Trapping Rain Water',
    description:
      'Given an elevation map represented by an array, compute how much water can be trapped after raining. Solve with multiple approaches.',
    difficulty: 'hard',
    category: 'Arrays',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 40,
    keyTopics: ['Two pointers', 'Stack', 'Dynamic programming', 'Prefix/suffix max'],
    interviewerNotes:
      'Probe for: brute force per-bar approach, DP with prefix/suffix max arrays, stack-based approach, optimal two-pointer O(1) space, 2D extension for bonus discussion.',
  },
  {
    slug: 'ps-serialize-binary-tree',
    title: 'Serialize and Deserialize Binary Tree',
    description:
      'Design an algorithm to serialize a binary tree to a string and deserialize it back. Handle null nodes and preserve the exact tree structure.',
    difficulty: 'hard',
    category: 'Trees',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 40,
    keyTopics: ['Tree traversal', 'Serialization', 'BFS vs DFS', 'String parsing'],
    interviewerNotes:
      'Probe for: preorder DFS vs level-order BFS approach, null sentinel handling, delimiter choice, deserialization with queue/index, handling edge cases (empty tree, skewed tree), space efficiency.',
  },
  {
    slug: 'ps-skyline-problem',
    title: 'The Skyline Problem',
    description:
      'Given a list of buildings with positions and heights, compute the skyline silhouette. Output the key points where the height changes.',
    difficulty: 'hard',
    category: 'Sorting',
    interviewCategory: 'PROBLEM_SOLVING',
    estimatedMinutes: 50,
    keyTopics: ['Sweep line', 'Priority queue', 'Event processing', 'Coordinate compression'],
    interviewerNotes:
      'Probe for: event-based sweep line approach, max heap for active buildings, handling overlapping buildings, start/end event ordering, duplicate height handling, divide and conquer alternative.',
  },
];

// ─── Data Structures: Easy ───────────────────────────────────────────

const DS_EASY_QUESTIONS: QuestionData[] = [
  {
    slug: 'ds-stack-with-queue',
    title: 'Implement Stack Using Queues',
    description:
      'Implement a last-in-first-out stack using only two queues. Support push, pop, top, and isEmpty operations with analysis of each approach.',
    difficulty: 'easy',
    category: 'Stacks & Queues',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 30,
    keyTopics: ['Queue operations', 'Stack semantics', 'Amortized complexity', 'Two-queue technique'],
    interviewerNotes:
      'Probe for: push-costly vs pop-costly approach, why two queues needed, amortized time analysis, single-queue optimization, comparison with native stack performance.',
  },
  {
    slug: 'ds-min-stack',
    title: 'Min Stack',
    description:
      'Design a stack that supports push, pop, top, and retrieving the minimum element in constant time. Handle duplicate minimums correctly.',
    difficulty: 'easy',
    category: 'Stacks & Queues',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 30,
    keyTopics: ['Auxiliary stack', 'O(1) minimum', 'Space optimization', 'Invariant maintenance'],
    interviewerNotes:
      'Probe for: auxiliary min stack approach, when to push/pop from min stack, handling duplicate minimums, single-stack encoding trick for O(1) extra space, thread safety.',
  },
  {
    slug: 'ds-circular-queue',
    title: 'Design a Circular Queue',
    description:
      'Implement a circular queue (ring buffer) with fixed capacity. Support enqueue, dequeue, front, rear, isEmpty, and isFull operations.',
    difficulty: 'easy',
    category: 'Stacks & Queues',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 30,
    keyTopics: ['Ring buffer', 'Modular arithmetic', 'Head/tail pointers', 'Capacity management'],
    interviewerNotes:
      'Probe for: head/tail pointer management, modular arithmetic for wrapping, full vs empty distinction, dynamic resizing extension, thread-safe variant, array vs linked list backing.',
  },
  {
    slug: 'ds-hash-map',
    title: 'Hash Map from Scratch',
    description:
      'Implement a hash map supporting get, put, and remove operations. Handle collisions, resizing, and load factor management.',
    difficulty: 'easy',
    category: 'Hash Tables',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 35,
    keyTopics: ['Hash function', 'Collision resolution', 'Load factor', 'Dynamic resizing'],
    interviewerNotes:
      'Probe for: hash function design, chaining vs open addressing, load factor threshold, resizing strategy (rehashing), key equality vs hash equality, distribution analysis.',
  },
  {
    slug: 'ds-linked-list-ops',
    title: 'Linked List Operations',
    description:
      'Implement a singly and doubly linked list with insert, delete, search, and reverse operations. Detect cycles and find the middle node.',
    difficulty: 'easy',
    category: 'Linked Lists',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 35,
    keyTopics: ['Pointer manipulation', 'Cycle detection', 'Two pointers', 'Reversal'],
    interviewerNotes:
      'Probe for: singly vs doubly linked list tradeoffs, Floyd\'s cycle detection, fast/slow pointer for middle, in-place reversal, sentinel node pattern, memory management.',
  },
  {
    slug: 'ds-queue-with-stack',
    title: 'Implement Queue Using Stacks',
    description:
      'Implement a first-in-first-out queue using only two stacks. Achieve amortized O(1) time for enqueue and dequeue operations.',
    difficulty: 'easy',
    category: 'Stacks & Queues',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 30,
    keyTopics: ['Stack operations', 'Queue semantics', 'Amortized analysis', 'Lazy transfer'],
    interviewerNotes:
      'Probe for: input/output stack approach, lazy transfer strategy, amortized O(1) proof, when transfer happens, comparison to circular buffer queue, peek optimization.',
  },
  {
    slug: 'ds-design-set',
    title: 'Design a Set Data Structure',
    description:
      'Implement a set supporting add, remove, contains, and getRandom in O(1) average time. Handle the getRandom requirement carefully.',
    difficulty: 'easy',
    category: 'Hash Tables',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 30,
    keyTopics: ['Hash map', 'Array', 'Random access', 'Swap-and-pop deletion'],
    interviewerNotes:
      'Probe for: hash map + array combination for O(1) random, swap-and-pop for O(1) removal, index mapping maintenance, handling duplicates variant, iterator invalidation.',
  },
];

// ─── Data Structures: Medium ────────────────────────────────────────

const DS_MEDIUM_QUESTIONS: QuestionData[] = [
  {
    slug: 'ds-trie',
    title: 'Implement a Trie (Prefix Tree)',
    description:
      'Build a trie data structure supporting insert, search, and prefix matching. Extend with autocomplete and wildcard search capabilities.',
    difficulty: 'medium',
    category: 'Trees',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['Trie nodes', 'Prefix matching', 'Autocomplete', 'Space optimization'],
    interviewerNotes:
      'Probe for: node structure (array vs hash map children), word-end marking, prefix search vs exact search, autocomplete with DFS, compressed trie optimization, wildcard "." search.',
  },
  {
    slug: 'ds-lru-cache',
    title: 'LRU Cache (Data Structure Focus)',
    description:
      'Design an LRU cache combining a hash map with a doubly linked list. Focus on the data structure invariants and node lifecycle management.',
    difficulty: 'medium',
    category: 'Linked Lists',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['Doubly linked list', 'Hash map integration', 'Node lifecycle', 'Eviction policy'],
    interviewerNotes:
      'Probe for: sentinel head/tail nodes, node promotion (move to front), eviction (remove from tail), hash map key-to-node mapping, capacity tracking, extending to LFU.',
  },
  {
    slug: 'ds-binary-heap',
    title: 'Binary Heap Implementation',
    description:
      'Implement a binary min-heap and max-heap with insert, extract-min/max, and heapify operations. Support building a heap from an array.',
    difficulty: 'medium',
    category: 'Heaps',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['Array representation', 'Sift up/down', 'Heapify', 'Priority queue'],
    interviewerNotes:
      'Probe for: array-based representation (parent/child index formulas), sift-up for insert, sift-down for extract, O(n) heapify proof, heap sort derivation, d-ary heap extension.',
  },
  {
    slug: 'ds-bst-iterator',
    title: 'BST Iterator',
    description:
      'Implement an iterator over a binary search tree that returns elements in sorted order. Use O(h) memory where h is the tree height.',
    difficulty: 'medium',
    category: 'Trees',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 35,
    keyTopics: ['In-order traversal', 'Controlled recursion', 'Stack-based iteration', 'Space efficiency'],
    interviewerNotes:
      'Probe for: stack-based controlled traversal, pushing left spine, next() and hasNext() implementation, O(h) space guarantee, amortized O(1) next(), Morris traversal for O(1) space.',
  },
  {
    slug: 'ds-graph-bfs-dfs',
    title: 'Graph BFS/DFS Implementation',
    description:
      'Implement breadth-first and depth-first search for graphs. Support adjacency list/matrix representations and handle both directed and undirected graphs.',
    difficulty: 'medium',
    category: 'Graphs',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['BFS queue', 'DFS stack/recursion', 'Visited set', 'Graph representations'],
    interviewerNotes:
      'Probe for: adjacency list vs matrix tradeoffs, BFS for shortest path in unweighted graphs, DFS for cycle detection, iterative vs recursive DFS, connected components, topological sort extension.',
  },
  {
    slug: 'ds-deque',
    title: 'Design a Deque (Double-Ended Queue)',
    description:
      'Implement a double-ended queue supporting O(1) insertion and removal at both ends. Use a circular buffer with dynamic resizing.',
    difficulty: 'medium',
    category: 'Stacks & Queues',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 35,
    keyTopics: ['Circular buffer', 'Dynamic resizing', 'Front/back operations', 'Amortized analysis'],
    interviewerNotes:
      'Probe for: circular buffer with head/tail, growth strategy (doubling), shrinking policy, modular arithmetic for wrapping, amortized O(1) proof, comparison with doubly linked list implementation.',
  },
  {
    slug: 'ds-priority-queue',
    title: 'Priority Queue with Decrease-Key',
    description:
      'Implement a priority queue that supports insert, extract-min, and decrease-key operations. Discuss applications in graph algorithms like Dijkstra.',
    difficulty: 'medium',
    category: 'Heaps',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['Binary heap', 'Index tracking', 'Decrease-key', 'Dijkstra integration'],
    interviewerNotes:
      'Probe for: heap with position map for O(log n) decrease-key, index tracking on swap, application in Dijkstra\'s algorithm, Fibonacci heap mention for O(1) amortized decrease-key, merge operation.',
  },
  {
    slug: 'ds-interval-tree',
    title: 'Interval Tree / Merge Intervals',
    description:
      'Design a data structure to store intervals and support efficient overlap queries and merging. Implement insert, query overlapping, and merge operations.',
    difficulty: 'medium',
    category: 'Trees',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['Interval overlap', 'Sorting', 'Tree structure', 'Query optimization'],
    interviewerNotes:
      'Probe for: sort by start time for merge, binary search tree keyed by interval start, overlap query logic, balanced tree for O(log n) operations, sweep line alternative.',
  },
  {
    slug: 'ds-circular-buffer-ring',
    title: 'Ring Buffer with Producer-Consumer',
    description:
      'Implement a thread-safe ring buffer for producer-consumer scenarios. Support multiple producers and consumers with blocking and non-blocking variants.',
    difficulty: 'medium',
    category: 'Concurrent',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 40,
    keyTopics: ['Ring buffer', 'Producer-consumer', 'Thread safety', 'Condition variables'],
    interviewerNotes:
      'Probe for: head/tail indices, full/empty detection, mutex + condition variables, lock-free options (CAS), single vs multi producer-consumer, backpressure handling.',
  },
];

// ─── Data Structures: Hard ──────────────────────────────────────────

const DS_HARD_QUESTIONS: QuestionData[] = [
  {
    slug: 'ds-skip-list',
    title: 'Skip List Implementation',
    description:
      'Implement a skip list providing O(log n) average search, insertion, and deletion. Handle probabilistic level generation and multi-level traversal.',
    difficulty: 'hard',
    category: 'Probabilistic',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 50,
    keyTopics: ['Probabilistic balancing', 'Multi-level linked list', 'Coin flip levels', 'Concurrent skip list'],
    interviewerNotes:
      'Probe for: probabilistic level assignment (coin flip), search path through levels, insertion with level generation, expected O(log n) analysis, comparison to balanced BST, concurrent skip list (CAS).',
  },
  {
    slug: 'ds-segment-tree',
    title: 'Segment Tree with Lazy Propagation',
    description:
      'Build a segment tree supporting range queries and range updates with lazy propagation. Handle sum, min, max, and custom merge operations.',
    difficulty: 'hard',
    category: 'Trees',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 50,
    keyTopics: ['Range queries', 'Lazy propagation', 'Tree construction', 'Custom merge functions'],
    interviewerNotes:
      'Probe for: tree construction from array, range query decomposition, lazy propagation for range updates, push-down mechanism, merge function abstraction, persistent segment tree extension.',
  },
  {
    slug: 'ds-persistent-stack',
    title: 'Persistent (Immutable) Stack',
    description:
      'Design a persistent stack where push/pop return new versions without modifying previous ones. Achieve structural sharing for space efficiency.',
    difficulty: 'hard',
    category: 'Functional',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 45,
    keyTopics: ['Structural sharing', 'Immutability', 'Path copying', 'Version management'],
    interviewerNotes:
      'Probe for: linked list with structural sharing, O(1) push/pop with new head, version tree, garbage collection of unreachable versions, extending to persistent queue/deque, fat node vs path copying.',
  },
  {
    slug: 'ds-lock-free-queue',
    title: 'Lock-Free Queue',
    description:
      'Implement a lock-free concurrent queue using compare-and-swap (CAS) operations. Handle the ABA problem and ensure linearizability.',
    difficulty: 'hard',
    category: 'Concurrent',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 50,
    keyTopics: ['CAS operations', 'ABA problem', 'Linearizability', 'Memory reclamation'],
    interviewerNotes:
      'Probe for: Michael-Scott queue algorithm, CAS on head/tail pointers, ABA problem and tagged pointers, memory reclamation (hazard pointers/epoch-based), linearizability proof sketch.',
  },
  {
    slug: 'ds-b-tree',
    title: 'B-Tree Operations',
    description:
      'Implement a B-tree with search, insertion (with node splitting), and deletion (with merging and redistribution). Discuss database indexing applications.',
    difficulty: 'hard',
    category: 'Trees',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 50,
    keyTopics: ['Node splitting', 'Merge/redistribute', 'Disk-oriented design', 'Database indexing'],
    interviewerNotes:
      'Probe for: B-tree properties (min/max keys), search traversal, insertion with proactive splitting, deletion with redistribution/merging, disk I/O optimization, B+ tree variant for databases.',
  },
  {
    slug: 'ds-red-black-tree',
    title: 'Red-Black Tree Insertion',
    description:
      'Implement insertion into a red-black tree with all rebalancing cases (recoloring and rotations). Maintain all five red-black tree invariants.',
    difficulty: 'hard',
    category: 'Trees',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 50,
    keyTopics: ['Self-balancing BST', 'Rotations', 'Recoloring', 'Invariant maintenance'],
    interviewerNotes:
      'Probe for: five RB-tree properties, uncle-based case analysis, left/right rotations, recoloring propagation, insertion fixup cases, comparison with AVL tree balance guarantees.',
  },
  {
    slug: 'ds-bloom-filter',
    title: 'Bloom Filter',
    description:
      'Implement a space-efficient Bloom filter for probabilistic set membership testing. Analyze false positive rates and optimize hash function count.',
    difficulty: 'hard',
    category: 'Probabilistic',
    interviewCategory: 'DATA_STRUCTURES',
    estimatedMinutes: 45,
    keyTopics: ['Bit array', 'Multiple hash functions', 'False positive rate', 'Space efficiency'],
    interviewerNotes:
      'Probe for: bit array with k hash functions, false positive probability formula, optimal k calculation, no false negatives guarantee, counting Bloom filter for deletion, practical applications (caching, spell check).',
  },
];

// ─── Design Patterns: Easy ──────────────────────────────────────────

const DP_EASY_QUESTIONS: QuestionData[] = [
  {
    slug: 'dp-singleton',
    title: 'Implement Thread-Safe Singleton',
    description:
      'Implement the Singleton pattern ensuring only one instance exists. Handle thread safety, lazy initialization, and discuss when singletons are appropriate.',
    difficulty: 'easy',
    category: 'Creational',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Lazy initialization', 'Thread safety', 'Double-checked locking', 'Anti-pattern awareness'],
    interviewerNotes:
      'Probe for: eager vs lazy initialization, double-checked locking, volatile keyword necessity, enum-based singleton, testing difficulties, dependency injection as alternative, when NOT to use.',
  },
  {
    slug: 'dp-observer',
    title: 'Observer Pattern for Event System',
    description:
      'Design an event system using the Observer pattern where publishers notify subscribers of changes. Support event filtering and unsubscription.',
    difficulty: 'easy',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Publish-subscribe', 'Event filtering', 'Decoupling', 'Memory leak prevention'],
    interviewerNotes:
      'Probe for: subject/observer interfaces, registration/deregistration, event type filtering, notification ordering, memory leaks from forgotten unsubscribe, weak references, async notification.',
  },
  {
    slug: 'dp-strategy',
    title: 'Strategy Pattern for Payment Processing',
    description:
      'Apply the Strategy pattern to implement interchangeable payment processing algorithms (credit card, PayPal, crypto). Support runtime strategy switching.',
    difficulty: 'easy',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Interface abstraction', 'Runtime selection', 'Open/closed principle', 'Composition over inheritance'],
    interviewerNotes:
      'Probe for: strategy interface design, context class holding strategy, runtime switching, factory for strategy creation, comparison with if/else chains, testing with mock strategies.',
  },
  {
    slug: 'dp-factory',
    title: 'Factory Pattern for Database Connectors',
    description:
      'Implement Factory and Abstract Factory patterns to create database connectors (PostgreSQL, MySQL, MongoDB) without exposing instantiation logic.',
    difficulty: 'easy',
    category: 'Creational',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Factory method', 'Abstract factory', 'Dependency inversion', 'Product families'],
    interviewerNotes:
      'Probe for: simple factory vs factory method vs abstract factory, when to use each, dependency inversion principle, product family consistency, registration-based factory, configuration-driven creation.',
  },
  {
    slug: 'dp-builder',
    title: 'Builder Pattern for Query Builder',
    description:
      'Design a fluent query builder using the Builder pattern. Support method chaining, validation, and building complex SQL or API queries step by step.',
    difficulty: 'easy',
    category: 'Creational',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Fluent interface', 'Method chaining', 'Step-by-step construction', 'Immutable building'],
    interviewerNotes:
      'Probe for: fluent API design, required vs optional parameters, validation before build, director class usage, telescoping constructor problem, immutable vs mutable builder.',
  },
  {
    slug: 'dp-adapter',
    title: 'Adapter Pattern for Legacy API Integration',
    description:
      'Use the Adapter pattern to integrate a legacy API with a modern interface. Handle data transformation, error mapping, and protocol differences.',
    difficulty: 'easy',
    category: 'Structural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Interface adaptation', 'Object vs class adapter', 'Data transformation', 'Legacy integration'],
    interviewerNotes:
      'Probe for: object adapter vs class adapter (composition vs inheritance), two-way adapter, data format transformation, error code mapping, when adapter becomes too complex (facade instead).',
  },
  {
    slug: 'dp-decorator-logging',
    title: 'Decorator Pattern for Logging',
    description:
      'Apply the Decorator pattern to add logging, timing, and retry behavior to service calls without modifying the original service code.',
    difficulty: 'easy',
    category: 'Structural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 30,
    keyTopics: ['Wrapping behavior', 'Composition', 'Transparent decoration', 'Stacking decorators'],
    interviewerNotes:
      'Probe for: decorator implementing same interface, composition chain, order of decoration matters, comparison with inheritance, TypeScript/Python decorator syntax, stacking multiple decorators.',
  },
];

// ─── Design Patterns: Medium ────────────────────────────────────────

const DP_MEDIUM_QUESTIONS: QuestionData[] = [
  {
    slug: 'dp-command-undo-redo',
    title: 'Command Pattern with Undo/Redo',
    description:
      'Implement the Command pattern with full undo/redo support for a text editor or drawing application. Handle command history and macro commands.',
    difficulty: 'medium',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['Command encapsulation', 'Undo stack', 'Redo stack', 'Macro commands'],
    interviewerNotes:
      'Probe for: command interface (execute/undo), command history stack, redo stack invalidation on new command, macro/composite commands, memento for complex undo, serializable commands for replay.',
  },
  {
    slug: 'dp-decorator-caching',
    title: 'Decorator Pattern for Caching Layer',
    description:
      'Build a caching decorator that wraps data access services with transparent caching. Support TTL, cache invalidation, and cache-aside pattern.',
    difficulty: 'medium',
    category: 'Structural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['Transparent caching', 'TTL management', 'Cache invalidation', 'Stacking with other decorators'],
    interviewerNotes:
      'Probe for: cache-aside pattern implementation, TTL-based expiration, cache key generation, invalidation strategies (write-through vs write-behind), decorator ordering (cache before retry?), distributed cache considerations.',
  },
  {
    slug: 'dp-state-machine',
    title: 'State Pattern for Order Workflow',
    description:
      'Model an order processing workflow using the State pattern. Handle states like pending, confirmed, shipped, delivered, and cancelled with valid transitions.',
    difficulty: 'medium',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['State transitions', 'Guard conditions', 'Event-driven states', 'Persistence'],
    interviewerNotes:
      'Probe for: state interface with transition methods, context class delegating to current state, invalid transition handling, guard conditions, event-driven triggers, persisting state, state history.',
  },
  {
    slug: 'dp-composite-filesystem',
    title: 'Composite Pattern for File System',
    description:
      'Model a file system hierarchy using the Composite pattern where files and directories share a common interface. Support recursive operations like size calculation.',
    difficulty: 'medium',
    category: 'Structural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 35,
    keyTopics: ['Tree structure', 'Uniform interface', 'Recursive operations', 'Leaf vs composite'],
    interviewerNotes:
      'Probe for: component interface (File/Directory), recursive size/search operations, add/remove children, transparency vs safety tradeoff, visitor pattern integration, cycle detection.',
  },
  {
    slug: 'dp-proxy-lazy-loading',
    title: 'Proxy Pattern for Lazy Loading',
    description:
      'Implement a virtual proxy that defers expensive object creation until first access. Support protection proxies for access control and logging proxies.',
    difficulty: 'medium',
    category: 'Structural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 35,
    keyTopics: ['Virtual proxy', 'Protection proxy', 'Lazy initialization', 'Access control'],
    interviewerNotes:
      'Probe for: virtual proxy for lazy loading, protection proxy for auth, remote proxy for RPC, caching proxy overlap with decorator, ES6 Proxy/Java dynamic proxy, smart reference counting.',
  },
  {
    slug: 'dp-mediator-chat',
    title: 'Mediator Pattern for Chat System',
    description:
      'Design a chat room system using the Mediator pattern where users communicate through a central mediator. Support rooms, private messages, and user presence.',
    difficulty: 'medium',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['Central coordination', 'Decoupled colleagues', 'Message routing', 'Event handling'],
    interviewerNotes:
      'Probe for: mediator interface, colleague registration, message routing logic, room-based isolation, private messaging, presence tracking, mediator becoming a god object risk, event bus alternative.',
  },
  {
    slug: 'dp-chain-of-responsibility',
    title: 'Chain of Responsibility for Middleware',
    description:
      'Build an HTTP middleware pipeline using the Chain of Responsibility pattern. Support authentication, logging, rate limiting, and CORS as composable handlers.',
    difficulty: 'medium',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['Handler chain', 'Request pipeline', 'Short-circuit behavior', 'Composability'],
    interviewerNotes:
      'Probe for: handler interface with next(), chain construction, short-circuiting (auth failure), handler ordering importance, Express/Koa middleware comparison, async handler support, error handling in chain.',
  },
  {
    slug: 'dp-facade-api-gateway',
    title: 'Facade Pattern for API Gateway',
    description:
      'Design an API gateway using the Facade pattern to simplify access to multiple backend services. Handle routing, aggregation, and authentication in a unified interface.',
    difficulty: 'medium',
    category: 'Structural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['Unified interface', 'Request aggregation', 'Routing', 'Backend abstraction'],
    interviewerNotes:
      'Probe for: facade vs proxy vs adapter, request routing logic, BFF (backend-for-frontend) aggregation, circuit breaker integration, versioning, rate limiting at gateway.',
  },
  {
    slug: 'dp-template-method-pipeline',
    title: 'Template Method for Data Pipelines',
    description:
      'Implement a data pipeline using the Template Method pattern where ETL steps share a common structure but allow customization of extract, transform, and load logic.',
    difficulty: 'medium',
    category: 'Behavioral',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 40,
    keyTopics: ['Template method', 'Hook methods', 'Pipeline stages', 'Extensibility'],
    interviewerNotes:
      'Probe for: abstract base class with template method, hook methods for customization, Hollywood principle, pipeline stage ordering, error handling between stages, idempotency.',
  },
];

// ─── Design Patterns: Hard ──────────────────────────────────────────

const DP_HARD_QUESTIONS: QuestionData[] = [
  {
    slug: 'dp-plugin-architecture',
    title: 'Plugin Architecture System',
    description:
      'Design a plugin architecture that allows third-party extensions to add functionality at defined extension points. Handle lifecycle, dependencies, and isolation.',
    difficulty: 'hard',
    category: 'Architectural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 50,
    keyTopics: ['Extension points', 'Plugin lifecycle', 'Dependency resolution', 'Sandboxing'],
    interviewerNotes:
      'Probe for: plugin interface/contract, extension points (hooks), plugin discovery and loading, dependency resolution between plugins, versioning, sandboxing/isolation, hot reload, real examples (VS Code, webpack).',
  },
  {
    slug: 'dp-cqrs-event-sourcing',
    title: 'CQRS with Event Sourcing',
    description:
      'Design a system using Command Query Responsibility Segregation with Event Sourcing. Separate read and write models with event-driven state reconstruction.',
    difficulty: 'hard',
    category: 'Architectural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 50,
    keyTopics: ['Command/query separation', 'Event store', 'Projections', 'Eventual consistency'],
    interviewerNotes:
      'Probe for: command vs query model separation, event store design, event replay for state reconstruction, projections for read models, eventual consistency handling, snapshotting for performance, saga pattern for multi-aggregate transactions.',
  },
  {
    slug: 'dp-saga-distributed',
    title: 'Saga Pattern for Distributed Transactions',
    description:
      'Implement the Saga pattern to manage distributed transactions across microservices. Support both choreography and orchestration approaches with compensating actions.',
    difficulty: 'hard',
    category: 'Architectural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 50,
    keyTopics: ['Choreography vs orchestration', 'Compensating transactions', 'Idempotency', 'Failure handling'],
    interviewerNotes:
      'Probe for: choreography (events) vs orchestration (coordinator), compensating transactions for rollback, idempotent operations, timeout handling, saga execution coordinator, status tracking, comparison with 2PC.',
  },
  {
    slug: 'dp-actor-model',
    title: 'Actor Model for Chat Application',
    description:
      'Design a chat system using the Actor Model where each user/room is an actor processing messages sequentially. Handle supervision, message delivery, and scaling.',
    difficulty: 'hard',
    category: 'Concurrency',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 50,
    keyTopics: ['Message passing', 'Actor hierarchy', 'Supervision trees', 'Location transparency'],
    interviewerNotes:
      'Probe for: actor encapsulation (state + behavior + mailbox), message passing semantics, supervision strategies (restart, escalate), location transparency for distribution, backpressure handling, comparison with thread-per-connection.',
  },
  {
    slug: 'dp-service-mesh',
    title: 'Service Mesh Pattern',
    description:
      'Design a service mesh providing cross-cutting concerns (discovery, load balancing, circuit breaking, observability) as infrastructure. Implement the sidecar proxy pattern.',
    difficulty: 'hard',
    category: 'Architectural',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 50,
    keyTopics: ['Sidecar proxy', 'Service discovery', 'Circuit breaking', 'Observability'],
    interviewerNotes:
      'Probe for: sidecar proxy pattern, control plane vs data plane, service discovery mechanism, load balancing strategies, circuit breaker implementation, distributed tracing, mTLS, comparison with API gateway, Istio/Linkerd examples.',
  },
  {
    slug: 'dp-circuit-breaker',
    title: 'Circuit Breaker Implementation',
    description:
      'Implement the Circuit Breaker pattern with closed, open, and half-open states. Handle failure thresholds, timeout-based recovery, and fallback strategies.',
    difficulty: 'hard',
    category: 'Resilience',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 45,
    keyTopics: ['State machine', 'Failure thresholds', 'Recovery probing', 'Fallback strategies'],
    interviewerNotes:
      'Probe for: three-state machine (closed/open/half-open), failure counting and threshold, timeout for open-to-half-open transition, success threshold for recovery, fallback responses, bulkhead pattern combination, monitoring/alerting.',
  },
  {
    slug: 'dp-repository-unit-of-work',
    title: 'Repository Pattern with Unit of Work',
    description:
      'Implement the Repository pattern with Unit of Work for managing database operations. Handle transaction boundaries, change tracking, and identity mapping.',
    difficulty: 'hard',
    category: 'Data Access',
    interviewCategory: 'DESIGN_PATTERNS',
    estimatedMinutes: 45,
    keyTopics: ['Repository abstraction', 'Transaction management', 'Change tracking', 'Identity map'],
    interviewerNotes:
      'Probe for: repository interface (CRUD abstraction), unit of work transaction scope, change tracking (dirty checking), identity map to prevent duplicate loading, commit/rollback semantics, specification pattern for queries, ORM comparison.',
  },
];

// ─── Batch 4: Infrastructure + Quality & Testing + Agile + Product ──

const KUBERNETES_QUESTIONS: QuestionData[] = [
  { slug: 'k8s-pods-deployments', title: 'Kubernetes: Pods, Deployments, and Services', description: 'Explain the relationship between Pods, ReplicaSets, Deployments, and Services. When would you use a StatefulSet vs Deployment?', difficulty: 'easy', category: 'Kubernetes', interviewCategory: 'KUBERNETES', estimatedMinutes: 30, keyTopics: ['Pods', 'Deployments', 'StatefulSet', 'Services', 'Labels and selectors'], interviewerNotes: 'Probe for: ReplicaSet as Deployment implementation detail, StatefulSet for ordered startup and stable identity, Service types (ClusterIP/NodePort/LoadBalancer), why pods are ephemeral.' },
  { slug: 'k8s-deployment-strategy', title: 'Zero-Downtime Deployment Strategy in Kubernetes', description: 'Design a zero-downtime deployment strategy for a stateful application with database migrations using rolling updates, blue-green, or canary.', difficulty: 'medium', category: 'Kubernetes', interviewCategory: 'KUBERNETES', estimatedMinutes: 40, keyTopics: ['Rolling update', 'Blue-green', 'Canary', 'readinessProbe', 'PodDisruptionBudget'], interviewerNotes: 'Probe for: readinessProbe gating traffic, PodDisruptionBudget for availability, blue-green for instant rollback, canary with Argo Rollouts, database migration compatibility (backward-compatible first).' },
  { slug: 'k8s-multi-tenant', title: 'Design a Multi-Tenant Kubernetes Platform', description: 'Design a Kubernetes platform for 50 engineering teams with resource isolation, RBAC, network policies, and cost attribution.', difficulty: 'hard', category: 'Kubernetes', interviewCategory: 'KUBERNETES', estimatedMinutes: 45, keyTopics: ['Namespaces', 'RBAC', 'NetworkPolicy', 'ResourceQuota', 'LimitRange'], interviewerNotes: 'Probe for: namespace-per-team isolation, RBAC binding to AD groups, NetworkPolicy for east-west traffic control, ResourceQuota to prevent noisy neighbors, Kyverno for policy enforcement.' },
];

const DOCKER_QUESTIONS: QuestionData[] = [
  { slug: 'docker-layers-caching', title: 'Docker Image Layers and Build Caching', description: 'Explain Docker image layers, how build cache works, and how to optimize a Dockerfile for a Node.js app to minimize rebuild time.', difficulty: 'easy', category: 'Docker', interviewCategory: 'DOCKER', estimatedMinutes: 30, keyTopics: ['Image layers', 'Build cache', 'Multi-stage builds', 'Layer ordering', '.dockerignore'], interviewerNotes: 'Probe for: copy package.json before app code (cache npm install), multi-stage to reduce final image size, .dockerignore to exclude node_modules, non-root user for security.' },
  { slug: 'docker-compose-dev', title: 'Docker Compose for a Full-Stack Development Environment', description: 'Design a Docker Compose setup for a full-stack app (NestJS + React + PostgreSQL + Redis) with hot reload, volume mounts, and service health checks.', difficulty: 'medium', category: 'Docker', interviewCategory: 'DOCKER', estimatedMinutes: 40, keyTopics: ['Docker Compose', 'Volume mounts', 'healthcheck', 'depends_on', 'Environment variables'], interviewerNotes: 'Probe for: named volumes vs bind mounts (bind for hot reload), healthcheck with depends_on condition, secrets via env_file not inline, network isolation between services.' },
  { slug: 'docker-container-security', title: 'Container Security Strategy', description: 'Design a container security strategy for a production environment: image scanning, runtime security, secrets management, and network isolation.', difficulty: 'hard', category: 'Docker', interviewCategory: 'DOCKER', estimatedMinutes: 45, keyTopics: ['Image scanning', 'Distroless images', 'Secrets management', 'Seccomp profiles', 'Least privilege'], interviewerNotes: 'Probe for: Trivy/Snyk image scanning in CI, distroless base images, no secrets in environment variables (use Vault/K8s secrets), seccomp/AppArmor profiles, rootless containers.' },
];

const OBSERVABILITY_QUESTIONS: QuestionData[] = [
  { slug: 'observability-three-pillars', title: 'Logs, Metrics, and Traces: The Three Pillars', description: 'Explain logs, metrics, and distributed traces, give an example of when each is essential, and describe how they complement each other.', difficulty: 'easy', category: 'Observability', interviewCategory: 'OBSERVABILITY', estimatedMinutes: 30, keyTopics: ['Logs', 'Metrics', 'Distributed tracing', 'OpenTelemetry', 'Correlation IDs'], interviewerNotes: 'Probe for: when metrics aren\'t enough (need logs for context), when logs aren\'t enough (need traces for flow), correlation ID linking all three, cardinality as the key metrics constraint.' },
  { slug: 'observability-stack-design', title: 'Design an Observability Stack for Microservices', description: 'Design an observability stack for 20 microservices: instrumentation, collection, storage, dashboards, and alerting strategy.', difficulty: 'medium', category: 'Observability', interviewCategory: 'OBSERVABILITY', estimatedMinutes: 40, keyTopics: ['OpenTelemetry', 'Prometheus', 'Jaeger', 'Grafana', 'Alert fatigue'], interviewerNotes: 'Probe for: OpenTelemetry for vendor-neutral instrumentation, Prometheus pull model vs push, sampling strategy for traces, dashboard hierarchy (fleet→service→endpoint), alert fatigue prevention.' },
  { slug: 'observability-slo-alerting', title: 'Design SLO-Based Alerting', description: 'Design an SLO-based alerting system for a payment API: define SLIs/SLOs/SLAs, error budget burn rate alerts, and incident escalation.', difficulty: 'hard', category: 'Observability', interviewCategory: 'OBSERVABILITY', estimatedMinutes: 45, keyTopics: ['SLI/SLO/SLA', 'Error budget', 'Burn rate alerts', 'Multi-window alerts', 'Incident escalation'], interviewerNotes: 'Probe for: SLI as ratio of good/total, error budget = 1 - SLO, burn rate = how fast budget is consumed, multi-window (1h+6h) to reduce noise, paging only on budget-impacting issues.' },
];

const SRE_QUESTIONS: QuestionData[] = [
  { slug: 'sre-error-budget', title: 'Explain Error Budgets and Their Use', description: 'Explain error budgets, how they enable product velocity decisions, and how to handle a team that has exhausted their budget.', difficulty: 'easy', category: 'SRE', interviewCategory: 'SRE', estimatedMinutes: 30, keyTopics: ['Error budget', 'SLO', 'Reliability vs velocity', 'Freeze policy', 'Post-mortem'], interviewerNotes: 'Probe for: error budget as reliability currency, using exhausted budget as trigger to freeze feature releases, blameless post-mortem process, toil tracking.' },
  { slug: 'sre-incident-runbook', title: 'Design a Runbook for a Critical Production Incident', description: 'Design a runbook and incident response process for a P0 database outage, covering detection, triage, mitigation, and post-mortem.', difficulty: 'medium', category: 'SRE', interviewCategory: 'SRE', estimatedMinutes: 40, keyTopics: ['Incident severity levels', 'On-call rotation', 'Runbook', 'MTTR', 'Blameless post-mortem'], interviewerNotes: 'Probe for: severity classification criteria, incident commander role, runbook as decision tree not essay, communication cadence during incident, 5 whys in post-mortem.' },
  { slug: 'sre-capacity-planning', title: 'Design a Capacity Planning Process', description: 'Design a capacity planning process for a service growing 50%/month. Include demand forecasting, load testing, and scaling triggers.', difficulty: 'hard', category: 'SRE', interviewCategory: 'SRE', estimatedMinutes: 45, keyTopics: ['Demand forecasting', 'Load testing', 'Auto-scaling', 'Headroom', 'Cost optimization'], interviewerNotes: 'Probe for: traffic pattern analysis, load test at 2x peak, 30% headroom rule, predictive vs reactive auto-scaling, cost optimization at scale (reserved vs spot instances).' },
];

const TERRAFORM_QUESTIONS: QuestionData[] = [
  { slug: 'terraform-state', title: 'Terraform State Management', description: 'Explain Terraform state, why it matters, and design a secure remote state setup for a team of 10 engineers working on the same infrastructure.', difficulty: 'easy', category: 'Terraform', interviewCategory: 'TERRAFORM', estimatedMinutes: 30, keyTopics: ['Terraform state', 'Remote backend', 'State locking', 'Workspace', 'Sensitive data'], interviewerNotes: 'Probe for: S3+DynamoDB for remote state + locking, never committing state to git, sensitive values in state, workspace vs directory-based environment separation.' },
  { slug: 'terraform-module-structure', title: 'Design a Terraform Module Structure', description: 'Design a Terraform module structure for a company with 5 teams managing shared VPC, Kubernetes, databases, and team-specific application infra.', difficulty: 'medium', category: 'Terraform', interviewCategory: 'TERRAFORM', estimatedMinutes: 40, keyTopics: ['Module composition', 'Root vs child modules', 'Variable design', 'Outputs', 'Version pinning'], interviewerNotes: 'Probe for: root module per environment, reusable child modules, interface design (minimal required vars, sensible defaults), explicit version pinning, module registry usage.' },
  { slug: 'terraform-multi-env-pipeline', title: 'Multi-Environment IaC Pipeline', description: 'Design a CI/CD pipeline for Terraform managing dev, staging, and prod environments with plan review, policy checks, and drift detection.', difficulty: 'hard', category: 'Terraform', interviewCategory: 'TERRAFORM', estimatedMinutes: 45, keyTopics: ['Terraform Cloud/Atlantis', 'OPA policy', 'Drift detection', 'Blast radius', 'Rollback strategy'], interviewerNotes: 'Probe for: plan as PR check, OPA/Sentinel for policy gates, targeted apply for blast radius reduction, drift detection schedule, what rollback means in IaC (often re-apply old code).' },
];

const CI_CD_QUESTIONS: QuestionData[] = [
  { slug: 'cicd-basics', title: 'Continuous Integration vs Continuous Delivery vs Deployment', description: 'Explain the difference between CI, CD (delivery), and CD (deployment). Walk through what happens from git push to production for a web service.', difficulty: 'easy', category: 'CI/CD', interviewCategory: 'CI_CD', estimatedMinutes: 30, keyTopics: ['CI vs CD', 'Pipeline stages', 'Artifact promotion', 'Feature flags', 'Trunk-based development'], interviewerNotes: 'Probe for: CI as fast feedback (build + test), CD delivery vs deployment distinction, artifact immutability (promote same artifact), feature flags enabling deployment without release.' },
  { slug: 'cicd-github-actions', title: 'Design a GitHub Actions CI/CD Pipeline', description: 'Design a GitHub Actions pipeline for a Node.js microservice: lint, test, build, containerize, push to registry, deploy to K8s staging, promote to prod with approval.', difficulty: 'medium', category: 'CI/CD', interviewCategory: 'CI_CD', estimatedMinutes: 40, keyTopics: ['GitHub Actions', 'Job matrix', 'Environment secrets', 'Manual approval', 'Deployment environments'], interviewerNotes: 'Probe for: parallel test/lint jobs, OIDC for cloud auth (not long-lived secrets), environment protection rules for production, docker layer caching in Actions.' },
  { slug: 'cicd-microservices-pipeline', title: 'Deploy Pipeline for 20 Microservices', description: 'Design a CI/CD pipeline for a monorepo with 20 microservices: change detection, independent deployments, dependency ordering, and rollback.', difficulty: 'hard', category: 'CI/CD', interviewCategory: 'CI_CD', estimatedMinutes: 45, keyTopics: ['Monorepo CI', 'Change detection', 'Affected services', 'Progressive delivery', 'Rollback orchestration'], interviewerNotes: 'Probe for: affected service detection (nx affected, turbo), independent deployment pipeline per service, shared library version management, progressive delivery with Argo Rollouts, coordinated rollback.' },
];

const TDD_QUESTIONS: QuestionData[] = [
  { slug: 'tdd-red-green-refactor', title: 'Apply the TDD Red-Green-Refactor Cycle', description: 'Walk through applying TDD to implement a password validator with complexity rules. Show the test-first cycle and explain what each color means.', difficulty: 'easy', category: 'TDD', interviewCategory: 'TDD', estimatedMinutes: 30, keyTopics: ['Red-Green-Refactor', 'Test-first', 'Minimal implementation', 'Triangulation', 'YAGNI'], interviewerNotes: 'Probe for: writing the minimal code to make the test pass (not more), triangulation for generalization, refactor only when green, YAGNI discipline.' },
  { slug: 'tdd-shopping-cart', title: 'TDD a Shopping Cart Feature', description: 'Apply TDD to implement a shopping cart with discounts, stock validation, and price calculation. Show test design choices and mocking strategy.', difficulty: 'medium', category: 'TDD', interviewCategory: 'TDD', estimatedMinutes: 40, keyTopics: ['Outside-in TDD', 'Unit vs integration tests', 'Test doubles', 'Acceptance tests', 'London vs Detroit school'], interviewerNotes: 'Probe for: outside-in (acceptance test first) vs inside-out (Detroit school), mock vs stub vs spy distinction, testing behavior not implementation, avoiding over-mocking.' },
  { slug: 'tdd-domain-model', title: 'TDD a Complex Domain Model', description: 'Apply TDD to a complex billing domain with prorations, credits, and multi-currency support. Explain how TDD drives the domain model design.', difficulty: 'hard', category: 'TDD', interviewCategory: 'TDD', estimatedMinutes: 45, keyTopics: ['TDD as design tool', 'Domain objects', 'Value objects', 'Property-based testing', 'Test maintainability'], interviewerNotes: 'Probe for: TDD exposing design problems (hard to test = poor design), value objects for Money/Currency, property-based tests for invariants, test pyramid at domain level.' },
];

const AGILE_COACHING_QUESTIONS: QuestionData[] = [
  { slug: 'agile-coach-role', title: 'The Agile Coach Role and Coaching Stances', description: 'Explain the Agile coach role and the five coaching stances. When do you use teaching vs mentoring vs coaching, and how do you avoid creating dependency?', difficulty: 'easy', category: 'Agile Coaching', interviewCategory: 'AGILE_COACHING', estimatedMinutes: 30, keyTopics: ['Coaching stances', 'Teaching vs coaching', 'Dependency trap', 'GROW model', 'Servant leadership'], interviewerNotes: 'Probe for: coaching stance vs expert stance distinction, GROW model structure, when to give answers vs ask questions, measuring coaching success by team independence.' },
  { slug: 'agile-coach-struggling-team', title: 'Coach a Team Struggling with Scrum', description: 'A team completes ceremonies but has no real collaboration, carries work across sprints, and blames the Scrum Master for planning failures. How do you coach this team?', difficulty: 'medium', category: 'Agile Coaching', interviewCategory: 'AGILE_COACHING', estimatedMinutes: 40, keyTopics: ['Team dysfunction', 'Scrum health check', 'Psychological safety', 'Working agreements', 'Retrospective techniques'], interviewerNotes: 'Probe for: diagnostic questions before intervening, distinguishing symptoms from root causes, working agreements as team ownership, retrospective format variation to surface real issues.' },
  { slug: 'agile-coach-enterprise', title: 'Design an Enterprise Agile Transformation', description: 'Design an Agile transformation for a 2000-person financial services company moving from waterfall, including a change management strategy.', difficulty: 'hard', category: 'Agile Coaching', interviewCategory: 'AGILE_COACHING', estimatedMinutes: 45, keyTopics: ['Transformation strategy', 'SAFe vs LeSS vs Scrum@Scale', 'Change management', 'Kotter 8-step', 'Measuring agility'], interviewerNotes: 'Probe for: starting with a pilot not company-wide rollout, top-down sponsorship + bottom-up adoption, framework pragmatism (SAFe for compliance, LeSS for less overhead), how to measure outcomes not ceremonies.' },
];

const KANBAN_QUESTIONS: QuestionData[] = [
  { slug: 'kanban-wip-limits', title: 'WIP Limits: Why They Improve Flow', description: 'Explain WIP limits, why limiting work paradoxically increases throughput, and how to determine the right WIP limit for a team.', difficulty: 'easy', category: 'Kanban', interviewCategory: 'KANBAN', estimatedMinutes: 30, keyTopics: ['WIP limits', "Little's Law", 'Context switching', 'Flow efficiency', 'Throughput'], interviewerNotes: "Probe for: Little's Law (cycle time = WIP/throughput), context switching cost, WIP limit surfacing blockers, starting with 1.5x team size as starting point." },
  { slug: 'kanban-support-team', title: 'Design a Kanban System for a Support Team', description: 'Design a Kanban board for a 10-person support team handling bugs, feature requests, and escalations with different SLAs.', difficulty: 'medium', category: 'Kanban', interviewCategory: 'KANBAN', estimatedMinutes: 40, keyTopics: ['Classes of service', 'SLA policies', 'Expedite lane', 'Replenishment cadence', 'Service level expectations'], interviewerNotes: 'Probe for: classes of service (expedite/fixed date/standard/intangible), explicit policies per class, dedicated expedite lane, cadence for replenishment meetings, age-based escalation.' },
  { slug: 'kanban-flow-metrics', title: 'Use Kanban Flow Metrics to Improve Delivery', description: 'A team\'s cycle time is growing and predictability is low. Use CFD, throughput histogram, and scatterplot to diagnose and fix the system.', difficulty: 'hard', category: 'Kanban', interviewCategory: 'KANBAN', estimatedMinutes: 45, keyTopics: ['Cumulative flow diagram', 'Cycle time scatterplot', 'Monte Carlo forecasting', 'Flow debt', 'Bottleneck identification'], interviewerNotes: 'Probe for: CFD band widening indicating WIP growth, scatterplot percentiles for SLE, Monte Carlo for probabilistic forecasting, identifying queue vs active work bottlenecks.' },
];

const PROJECT_MANAGEMENT_QUESTIONS: QuestionData[] = [
  { slug: 'pm-triple-constraint', title: 'The Triple Constraint in Project Management', description: 'Explain the triple constraint (scope, time, cost). A stakeholder adds a major feature with no budget or timeline change — walk through your response.', difficulty: 'easy', category: 'Project Management', interviewCategory: 'PROJECT_MANAGEMENT', estimatedMinutes: 30, keyTopics: ['Triple constraint', 'Scope creep', 'Change control', 'Trade-off analysis', 'Stakeholder communication'], interviewerNotes: 'Probe for: you can\'t fix all three simultaneously, impact analysis before responding, formal change request process, options presentation (add time OR cut scope OR add budget).' },
  { slug: 'pm-project-recovery', title: 'Recover a Failing Project', description: 'A project is 3 months late, 40% over budget, and team morale is low. Walk through your project recovery assessment and plan.', difficulty: 'medium', category: 'Project Management', interviewCategory: 'PROJECT_MANAGEMENT', estimatedMinutes: 40, keyTopics: ['Project health assessment', 'EVM recovery', 'Scope reduction', 'Stakeholder reset', 'Team stabilization'], interviewerNotes: 'Probe for: diagnosis before prescription (assess scope, schedule, cost, risk, team), stakeholder expectation reset with data, MVP scope reduction, when to recommend cancellation vs recovery.' },
  { slug: 'pm-program-governance', title: 'Design a Program Governance Structure', description: 'Design program governance for a strategic initiative spanning 5 projects, 80 people, and 18 months with shared dependencies.', difficulty: 'hard', category: 'Project Management', interviewCategory: 'PROJECT_MANAGEMENT', estimatedMinutes: 45, keyTopics: ['Program governance', 'Steering committee', 'Benefits realization', 'Dependency management', 'RAG reporting'], interviewerNotes: 'Probe for: steering committee cadence and escalation criteria, benefits realization plan, dependency register and critical path across projects, RAG status with evidence not opinion.' },
];

const UX_RESEARCH_QUESTIONS: QuestionData[] = [
  { slug: 'uxr-qual-vs-quant', title: 'Qualitative vs Quantitative Research Methods', description: 'Compare qualitative and quantitative UX research methods. Given a checkout redesign with high drop-off, which methods would you use and in what sequence?', difficulty: 'easy', category: 'UX Research', interviewCategory: 'UX_RESEARCH', estimatedMinutes: 30, keyTopics: ['Qualitative vs quantitative', 'Generative vs evaluative', 'Sample size', 'Method triangulation', 'Research questions'], interviewerNotes: 'Probe for: quant to find where the problem is (analytics), qual to understand why (interviews, usability), generative before evaluative, method choice driven by research question.' },
  { slug: 'uxr-research-plan', title: 'Design a User Research Plan for a New Feature', description: 'Design a research plan for a new collaboration feature: research questions, methods, participants, timeline, and how findings will inform design.', difficulty: 'medium', category: 'UX Research', interviewCategory: 'UX_RESEARCH', estimatedMinutes: 40, keyTopics: ['Research plan', 'Participant recruitment', 'Discussion guide', 'Synthesis methods', 'Research impact'], interviewerNotes: 'Probe for: research questions preceding method selection, screener criteria for right participants, affinity mapping for synthesis, how to communicate findings to PMs vs designers.' },
  { slug: 'uxr-research-ops', title: 'Design a Research Ops Function', description: 'Design a Research Ops function for a 40-person product org with 8 researchers. Cover participant panel, tooling, knowledge management, and democratizing research.', difficulty: 'hard', category: 'UX Research', interviewCategory: 'UX_RESEARCH', estimatedMinutes: 45, keyTopics: ['Research Ops', 'Participant panel', 'Insights repository', 'Research democratization', 'ROI of research'], interviewerNotes: 'Probe for: participant panel management (opt-in, GDPR, incentives), insights repository to prevent research rework, when to democratize vs protect research quality, measuring research impact.' },
];

const PRODUCT_ANALYTICS_QUESTIONS: QuestionData[] = [
  { slug: 'pa-funnel-analysis', title: 'Build and Analyze a Conversion Funnel', description: 'Build a signup-to-purchase funnel in Mixpanel. Interpret drop-off rates, segment by acquisition channel, and identify the biggest conversion bottleneck.', difficulty: 'easy', category: 'Product Analytics', interviewCategory: 'PRODUCT_ANALYTICS', estimatedMinutes: 30, keyTopics: ['Funnel analysis', 'Drop-off rates', 'Segmentation', 'Conversion bottleneck', 'Statistical significance'], interviewerNotes: 'Probe for: defining funnel steps as events not pages, segmentation revealing channel-specific issues, sample size before acting on differences, next steps after finding bottleneck.' },
  { slug: 'pa-tracking-plan', title: 'Design an Analytics Tracking Plan', description: 'Design an event tracking plan for a new mobile app from scratch: event taxonomy, naming conventions, properties, and implementation governance.', difficulty: 'medium', category: 'Product Analytics', interviewCategory: 'PRODUCT_ANALYTICS', estimatedMinutes: 40, keyTopics: ['Event taxonomy', 'Naming conventions', 'Properties design', 'Tracking plan governance', 'Analytics debt'], interviewerNotes: 'Probe for: noun_verb naming convention, consistent property naming, distinguishing user traits from event properties, review process to prevent analytics debt, Segment/Amplitude schema registry.' },
  { slug: 'pa-experimentation-platform', title: 'Design an Experimentation Platform', description: 'Design an A/B testing platform for running 100 concurrent experiments with proper statistical rigor, guardrail metrics, and organizational adoption.', difficulty: 'hard', category: 'Product Analytics', interviewCategory: 'PRODUCT_ANALYTICS', estimatedMinutes: 45, keyTopics: ['Assignment layer', 'Analysis layer', 'CUPED', 'Multiple comparisons', 'Guardrail metrics'], interviewerNotes: 'Probe for: hash-based assignment for consistency, CUPED for variance reduction, FWER/FDR for multiple comparisons, guardrail metrics to prevent harmful experiments, culture of learning from failed tests.' },
];

const GROWTH_QUESTIONS: QuestionData[] = [
  { slug: 'growth-aarrr-framework', title: 'Apply AARRR to Diagnose a Growth Problem', description: 'Your B2C app has flat DAU for 6 months. Walk through the AARRR framework to diagnose where the growth problem lies and what data you would look at first.', difficulty: 'easy', category: 'Growth', interviewCategory: 'GROWTH', estimatedMinutes: 30, keyTopics: ['AARRR', 'Acquisition', 'Activation', 'Retention', 'North Star Metric'], interviewerNotes: 'Probe for: isolating each funnel stage with metrics before diagnosing, why retention is usually the real problem (DAU/MAU ratio), distinguishing acquisition problem from retention problem.' },
  { slug: 'growth-viral-referral', title: 'Design a Viral Referral Program', description: 'Design a referral program for a B2C fintech app targeting a viral coefficient >1. Cover reward structure, mechanics, fraud prevention, and measurement.', difficulty: 'medium', category: 'Growth', interviewCategory: 'GROWTH', estimatedMinutes: 40, keyTopics: ['Viral coefficient', 'K-factor', 'Referral mechanics', 'Anti-fraud', 'Double-sided vs single-sided'], interviewerNotes: 'Probe for: K-factor = invites sent × conversion rate, double-sided rewards (inviter + invitee), fraud: one device/IP limit, referral timing (after aha moment not signup), CAC comparison vs paid.' },
  { slug: 'growth-b2b-model', title: 'Design a Growth Model for B2B SaaS', description: 'Build a growth model for a B2B SaaS product at $2M ARR targeting $10M. Define the growth levers, model the compounding effects, and prioritize initiatives.', difficulty: 'hard', category: 'Growth', interviewCategory: 'GROWTH', estimatedMinutes: 45, keyTopics: ['Growth model', 'ARR decomposition', 'NRR', 'PLG + sales motion', 'Payback period'], interviewerNotes: 'Probe for: ARR = new + expansion - churn, NRR as growth health indicator, CAC payback period per channel, PLG for self-serve + sales for enterprise, which lever has most compounding impact.' },
];

// ─── UX & Design ────────────────────────────────────────────────────

const UI_DESIGN_QUESTIONS: QuestionData[] = [
  { slug: 'uid-visual-hierarchy', title: 'Design Visual Hierarchy for a Complex Dashboard', description: 'A data analytics dashboard has 15 widgets, 3 navigation levels, and real-time metrics. Design the visual hierarchy to guide users to the most important information first.', difficulty: 'easy', category: 'UI Design', interviewCategory: 'UI_DESIGN', estimatedMinutes: 30, keyTopics: ['Visual hierarchy', 'Typography scale', 'Color weight', 'Whitespace', 'Information density'], interviewerNotes: 'Probe for: using size/color/position to establish hierarchy, reducing visual noise with whitespace, grouping related metrics, progressive disclosure for less-used widgets, contrast for primary vs secondary actions.' },
  { slug: 'uid-design-system-visual', title: 'Create a Cohesive Visual Language for Multi-Product Suite', description: 'Your company has 4 products with inconsistent visual styles. Design a unified visual language covering color, typography, spacing, and component appearance that works across all products.', difficulty: 'medium', category: 'UI Design', interviewCategory: 'UI_DESIGN', estimatedMinutes: 40, keyTopics: ['Design tokens', 'Brand consistency', 'Typography system', 'Color palette', 'Cross-product theming'], interviewerNotes: 'Probe for: token-based approach for consistency, shared foundation with product-specific accent colors, typography scale that works at all sizes, how to handle existing product identity while unifying, migration strategy from old to new.' },
  { slug: 'uid-responsive-complex', title: 'Responsive Layout Strategy for Data-Heavy Enterprise App', description: 'Design a responsive layout strategy for an enterprise CRM with complex data tables, multi-panel views, and dense forms that must work from 320px mobile to 4K ultrawide monitors.', difficulty: 'hard', category: 'UI Design', interviewCategory: 'UI_DESIGN', estimatedMinutes: 45, keyTopics: ['Responsive breakpoints', 'Adaptive layouts', 'Data table patterns', 'Content prioritization', 'Progressive disclosure'], interviewerNotes: 'Probe for: not just shrinking columns but rethinking information display per breakpoint, card stacking vs horizontal scroll for tables on mobile, multi-panel collapse strategy, touch vs mouse interaction differences, testing at extreme viewports.' },
];

const INTERACTION_DESIGN_QUESTIONS: QuestionData[] = [
  { slug: 'ixd-form-wizard', title: 'Design a Multi-Step Form with Validation Feedback', description: 'Design the interaction model for a 6-step insurance application form with conditional logic, inline validation, save-and-resume, and progress tracking.', difficulty: 'easy', category: 'Interaction Design', interviewCategory: 'INTERACTION_DESIGN', estimatedMinutes: 30, keyTopics: ['Multi-step forms', 'Inline validation', 'Progress indication', 'Error recovery', 'Save state'], interviewerNotes: 'Probe for: when to validate (on blur vs on submit vs on change), progress bar vs stepper pattern, handling conditional steps that change total, auto-save vs explicit save, going back without losing data.' },
  { slug: 'ixd-notification-system', title: 'Design Interaction Model for Real-Time Notification Center', description: 'Design the interaction model for a notification center receiving 50+ notifications/day: delivery, prioritization, grouping, actions, and read/unread state management.', difficulty: 'medium', category: 'Interaction Design', interviewCategory: 'INTERACTION_DESIGN', estimatedMinutes: 40, keyTopics: ['Notification priority', 'Grouping patterns', 'Toast vs banner vs badge', 'Bulk actions', 'Do Not Disturb'], interviewerNotes: 'Probe for: notification priority levels and their display patterns, grouping similar notifications, toast duration and stacking, swipe-to-dismiss vs swipe-to-action, mark-all-read, DND mode, notification preferences.' },
  { slug: 'ixd-collaborative-editing', title: 'Design Real-Time Collaborative Editing Interactions', description: 'Design the interaction patterns for a collaborative document editor showing presence, cursors, selections, conflict resolution, and commenting in real-time.', difficulty: 'hard', category: 'Interaction Design', interviewCategory: 'INTERACTION_DESIGN', estimatedMinutes: 45, keyTopics: ['Multiplayer cursors', 'Presence indicators', 'Conflict resolution UX', 'Real-time updates', 'Commenting'], interviewerNotes: 'Probe for: cursor and selection rendering for 10+ users, color-coded presence with name labels, handling simultaneous edits (OT/CRDT user-facing behavior), inline commenting with threading, offline editing and sync resolution.' },
];

const UX_DESIGN_QUESTIONS: QuestionData[] = [
  { slug: 'uxd-onboarding-flow', title: 'Design an Onboarding Experience for a SaaS Product', description: 'Design an onboarding flow for a project management SaaS tool that needs users to: create a workspace, invite team members, set up their first project, and learn key features.', difficulty: 'easy', category: 'UX Design', interviewCategory: 'UX_DESIGN', estimatedMinutes: 30, keyTopics: ['Onboarding UX', 'Activation metrics', 'Progressive disclosure', 'Aha moment', 'Empty states'], interviewerNotes: 'Probe for: identifying the aha moment (first project with tasks), minimizing steps to value, skip vs require for non-essential steps, empty state design that teaches, measuring activation rate.' },
  { slug: 'uxd-information-architecture', title: 'Restructure IA for a Growing Product with 50+ Features', description: 'A B2B SaaS product has grown from 5 to 50+ features over 3 years. The navigation is cluttered and users report not finding features. Redesign the information architecture.', difficulty: 'medium', category: 'UX Design', interviewCategory: 'UX_DESIGN', estimatedMinutes: 40, keyTopics: ['Information architecture', 'Card sorting', 'Tree testing', 'Navigation design', 'Feature discoverability'], interviewerNotes: 'Probe for: conducting card sorts to understand user mental models, tree testing to validate proposed IA, grouping by user task not feature name, global search as fallback, contextual navigation vs global navigation trade-offs.' },
  { slug: 'uxd-enterprise-workflow', title: 'Design a Complex Multi-Role Approval Workflow UX', description: 'Design the UX for a procurement approval workflow with 4 approval levels, delegation, rejection with comments, conditional routing, and audit trails for compliance.', difficulty: 'hard', category: 'UX Design', interviewCategory: 'UX_DESIGN', estimatedMinutes: 45, keyTopics: ['Workflow design', 'Role-based UX', 'Status tracking', 'Audit trail', 'Edge cases'], interviewerNotes: 'Probe for: clear status visualization across approval stages, handling delegation and out-of-office, rejection with required reason and re-submission, batch approvals for reviewers, mobile approval capabilities, compliance audit trail display.' },
];

const DESIGN_SYSTEMS_QUESTIONS: QuestionData[] = [
  { slug: 'ds-component-library', title: 'Plan a Component Library for a New Product', description: 'You are starting a new product from scratch. Plan a component library covering the initial set of components, their API design, documentation strategy, and tooling.', difficulty: 'easy', category: 'Design Systems', interviewCategory: 'DESIGN_SYSTEMS', estimatedMinutes: 30, keyTopics: ['Component taxonomy', 'API design', 'Documentation', 'Storybook', 'Atomic design'], interviewerNotes: 'Probe for: starting with primitives not pages, atomic design approach, consistent prop naming, Storybook for development and documentation, accessibility baked in from start, avoiding premature abstraction.' },
  { slug: 'ds-multi-platform', title: 'Design a Design System for Web, iOS, and Android', description: 'Design a design system that serves web (React), iOS (SwiftUI), and Android (Compose) from a single source of truth for tokens, with platform-appropriate component implementations.', difficulty: 'medium', category: 'Design Systems', interviewCategory: 'DESIGN_SYSTEMS', estimatedMinutes: 40, keyTopics: ['Design tokens', 'Multi-platform', 'Style Dictionary', 'Platform conventions', 'Token transforms'], interviewerNotes: 'Probe for: tokens as single source of truth, Style Dictionary for transforms, platform-specific component behavior vs shared visual style, handling platform conventions (iOS back gesture vs Android), token naming that is platform-agnostic.' },
  { slug: 'ds-governance-scale', title: 'Design Governance for a Design System Used by 20+ Teams', description: 'Your design system is used by 20+ product teams. Design the governance model covering contribution workflow, breaking changes, versioning, and ensuring adoption without mandates.', difficulty: 'hard', category: 'Design Systems', interviewCategory: 'DESIGN_SYSTEMS', estimatedMinutes: 45, keyTopics: ['Governance model', 'Contribution workflow', 'Adoption metrics', 'Breaking changes', 'Federated model'], interviewerNotes: 'Probe for: centralized vs federated vs hybrid model, RFC process for new components, breaking change policy with migration support, measuring adoption (coverage scans), community building over mandates, office hours and champions programs.' },
];

// ─── Batch 3: Architecture + Data & AI ──────────────────────────────

const DISTRIBUTED_SYSTEMS_QUESTIONS: QuestionData[] = [
  { slug: 'dist-cap-theorem', title: 'CAP Theorem: Choosing Consistency vs Availability', description: 'Explain CAP theorem with concrete examples. Given a global e-commerce checkout, choose CP or AP and justify every trade-off.', difficulty: 'easy', category: 'Distributed Systems', interviewCategory: 'DISTRIBUTED_SYSTEMS', estimatedMinutes: 30, keyTopics: ['CAP theorem', 'CP vs AP', 'Consistency models', 'Network partition', 'PACELC'], interviewerNotes: 'Probe for: why CA is not real in distributed systems, PACELC as more nuanced model, strong vs eventual consistency use cases, Dynamo vs Spanner as examples.' },
  { slug: 'dist-locking', title: 'Design a Distributed Locking Service', description: 'Design a distributed lock for a payment deduplication system. Handle lock acquisition, TTL expiry, fencing tokens, and node failures.', difficulty: 'medium', category: 'Distributed Systems', interviewCategory: 'DISTRIBUTED_SYSTEMS', estimatedMinutes: 40, keyTopics: ['Distributed lock', 'Fencing token', 'TTL', 'Redis Redlock', 'Lease renewal'], interviewerNotes: 'Probe for: why Redis single-node lock is unsafe, Redlock controversy, fencing tokens for storage safety, GC pause problems, ZooKeeper as alternative.' },
  { slug: 'dist-consensus', title: 'Implement Consensus in a Distributed Database', description: 'Design a distributed database with strong consistency guarantees. Explain how Raft or Paxos achieves consensus and handles leader failure.', difficulty: 'hard', category: 'Distributed Systems', interviewCategory: 'DISTRIBUTED_SYSTEMS', estimatedMinutes: 45, keyTopics: ['Raft', 'Paxos', 'Leader election', 'Log replication', 'Split brain prevention'], interviewerNotes: 'Probe for: Raft election process, log replication quorum, handling split brain, why Raft is simpler than Paxos, CockroachDB/etcd as real examples.' },
];

const EVENT_DRIVEN_QUESTIONS: QuestionData[] = [
  { slug: 'event-sourcing-basics', title: 'Design an Event-Sourced Order System', description: 'Design an event-sourced order management system. Explain events vs commands, how to rebuild state from events, and snapshot strategy.', difficulty: 'easy', category: 'Event-Driven Architecture', interviewCategory: 'EVENT_DRIVEN', estimatedMinutes: 30, keyTopics: ['Event sourcing', 'Commands vs events', 'Event store', 'State rebuild', 'Snapshots'], interviewerNotes: 'Probe for: events as immutable facts, replaying events to rebuild state, snapshot to avoid replaying all history, projection views.' },
  { slug: 'event-driven-order-processing', title: 'Event-Driven Order Processing Pipeline', description: 'Design an event-driven architecture for order processing: payment, inventory, fulfillment, and notification as independent services.', difficulty: 'medium', category: 'Event-Driven Architecture', interviewCategory: 'EVENT_DRIVEN', estimatedMinutes: 40, keyTopics: ['Choreography', 'Orchestration', 'Saga pattern', 'Compensation', 'Idempotency'], interviewerNotes: 'Probe for: choreography vs orchestration trade-offs, saga for distributed transactions, compensation events for rollback, idempotent consumers.' },
  { slug: 'event-driven-eventual-consistency', title: 'Handle Eventual Consistency in Event-Driven Systems', description: 'Design a product catalog that must stay eventually consistent across 5 microservices consuming the same events, with conflict resolution.', difficulty: 'hard', category: 'Event-Driven Architecture', interviewCategory: 'EVENT_DRIVEN', estimatedMinutes: 45, keyTopics: ['Eventual consistency', 'Outbox pattern', 'Idempotency keys', 'Event ordering', 'CRDT'], interviewerNotes: 'Probe for: outbox pattern for reliable event publishing, at-least-once delivery + idempotent consumers, vector clocks for ordering, CRDTs for conflict resolution.' },
];

const DDD_QUESTIONS: QuestionData[] = [
  { slug: 'ddd-bounded-context', title: 'Define Bounded Contexts for an E-Commerce Domain', description: 'Identify bounded contexts for an e-commerce platform (ordering, inventory, shipping, billing), define their boundaries, and explain context mapping.', difficulty: 'easy', category: 'Domain-Driven Design', interviewCategory: 'DDD', estimatedMinutes: 30, keyTopics: ['Bounded context', 'Context map', 'Ubiquitous language', 'Anti-corruption layer', 'Shared kernel'], interviewerNotes: 'Probe for: why "Product" means different things in catalog vs inventory, context map relationships (ACL, shared kernel, partnership), ubiquitous language per context.' },
  { slug: 'ddd-aggregate-design', title: 'Design a DDD Aggregate for an Order', description: 'Design the Order aggregate root for an e-commerce system. Define invariants, enforce them, and explain aggregate boundary decisions.', difficulty: 'medium', category: 'Domain-Driven Design', interviewCategory: 'DDD', estimatedMinutes: 40, keyTopics: ['Aggregate root', 'Invariants', 'Value objects', 'Domain events', 'Repository pattern'], interviewerNotes: 'Probe for: aggregate as consistency boundary, only root crosses boundary, value objects for OrderItem, domain events for side effects, small aggregates prefer.' },
  { slug: 'ddd-cqrs-aggregate', title: 'CQRS with a Complex DDD Aggregate', description: 'Design a CQRS + event sourcing implementation for a complex trading platform aggregate with high read/write asymmetry.', difficulty: 'hard', category: 'Domain-Driven Design', interviewCategory: 'DDD', estimatedMinutes: 45, keyTopics: ['CQRS', 'Command side', 'Query side', 'Read models', 'Eventual consistency'], interviewerNotes: 'Probe for: separate read/write models, eventual consistency between write model and read projections, event store as source of truth, multiple read models for different use cases.' },
];

const API_DESIGN_QUESTIONS: QuestionData[] = [
  { slug: 'api-rest-principles', title: 'Design a RESTful API for a Blog Platform', description: 'Design a REST API for posts, comments, users, and tags. Apply correct HTTP verbs, status codes, and resource naming conventions.', difficulty: 'easy', category: 'API Design', interviewCategory: 'API_DESIGN', estimatedMinutes: 30, keyTopics: ['REST principles', 'HTTP verbs', 'Status codes', 'Resource naming', 'HATEOAS'], interviewerNotes: 'Probe for: noun-based resource URIs, correct verb usage (PUT vs PATCH), idempotency, pagination strategy, error response format.' },
  { slug: 'api-versioning-strategy', title: 'Design an API Versioning Strategy', description: 'Design a versioning and deprecation strategy for a public API serving 10,000 third-party integrations that must not break.', difficulty: 'medium', category: 'API Design', interviewCategory: 'API_DESIGN', estimatedMinutes: 40, keyTopics: ['URL versioning', 'Header versioning', 'Deprecation policy', 'Breaking changes', 'API lifecycle'], interviewerNotes: 'Probe for: URL vs header vs content-type versioning trade-offs, what constitutes a breaking change, sunset headers, deprecation timeline, maintaining multiple versions.' },
  { slug: 'api-gateway-design', title: 'Design an API Gateway with Auth and Rate Limiting', description: 'Design an API gateway handling authentication, rate limiting, request routing, and response transformation for 50 microservices.', difficulty: 'hard', category: 'API Design', interviewCategory: 'API_DESIGN', estimatedMinutes: 45, keyTopics: ['API gateway', 'Rate limiting algorithms', 'JWT validation', 'Circuit breaker', 'Request aggregation'], interviewerNotes: 'Probe for: token bucket vs sliding window rate limiting, JWT validation at gateway vs service, circuit breaker for downstream failures, request aggregation for chatty clients.' },
];

const MESSAGING_SYSTEMS_QUESTIONS: QuestionData[] = [
  { slug: 'messaging-kafka-vs-rabbit', title: 'Kafka vs RabbitMQ: Choose for Your Use Case', description: 'Compare Kafka and RabbitMQ for two scenarios: high-volume event streaming and task queue with retries. Justify your choice for each.', difficulty: 'easy', category: 'Messaging Systems', interviewCategory: 'MESSAGING_SYSTEMS', estimatedMinutes: 30, keyTopics: ['Kafka', 'RabbitMQ', 'Log-based vs queue', 'Consumer groups', 'Message replay'], interviewerNotes: 'Probe for: Kafka log retention enabling replay, RabbitMQ push model for tasks, Kafka consumer groups for parallel processing, dead letter queues in RabbitMQ.' },
  { slug: 'messaging-event-pipeline', title: 'Design a Kafka Event Processing Pipeline', description: 'Design a Kafka pipeline ingesting 1M events/sec from IoT devices: partition strategy, consumer groups, dead letter handling, and exactly-once semantics.', difficulty: 'medium', category: 'Messaging Systems', interviewCategory: 'MESSAGING_SYSTEMS', estimatedMinutes: 40, keyTopics: ['Partitioning', 'Consumer groups', 'Exactly-once', 'Dead letter topics', 'Backpressure'], interviewerNotes: 'Probe for: partition key strategy for ordering, consumer group rebalancing, idempotent producers + transactions for EOS, DLQ for poison messages.' },
  { slug: 'messaging-ordering-guarantee', title: 'Guarantee Message Ordering with Exactly-Once Delivery', description: 'Design a financial transaction messaging system that guarantees strict ordering per account with exactly-once delivery across failures.', difficulty: 'hard', category: 'Messaging Systems', interviewCategory: 'MESSAGING_SYSTEMS', estimatedMinutes: 45, keyTopics: ['Ordering guarantees', 'Idempotency', 'Sequence numbers', 'Transactional outbox', 'Fencing'], interviewerNotes: 'Probe for: per-partition ordering, idempotency key on consumer side, sequence number gaps detection, outbox pattern for reliable publishing, deduplication window sizing.' },
];

const CACHING_STRATEGIES_QUESTIONS: QuestionData[] = [
  { slug: 'caching-invalidation', title: 'Cache Invalidation Strategies', description: 'A product catalog caches prices that change frequently. Compare TTL, write-through, write-behind, and event-based invalidation strategies.', difficulty: 'easy', category: 'Caching', interviewCategory: 'CACHING_STRATEGIES', estimatedMinutes: 30, keyTopics: ['TTL', 'Write-through', 'Write-behind', 'Cache invalidation', 'Stale-while-revalidate'], interviewerNotes: 'Probe for: TTL staleness vs event invalidation freshness, write-through consistency cost, write-behind durability risk, cache stampede on invalidation.' },
  { slug: 'caching-multi-layer', title: 'Design a Multi-Layer Cache Architecture', description: 'Design a multi-layer cache (browser, CDN, application, database) for a news site with 10M daily active users and high read/write ratio.', difficulty: 'medium', category: 'Caching', interviewCategory: 'CACHING_STRATEGIES', estimatedMinutes: 40, keyTopics: ['Cache hierarchy', 'Cache-Control headers', 'Redis', 'CDN', 'Cache key design'], interviewerNotes: 'Probe for: appropriate TTL per layer, cache key namespacing, vary header for CDN, Redis cluster vs single, hot key problem and local cache mitigation.' },
  { slug: 'caching-distributed-consistency', title: 'Distributed Cache with Consistency Guarantees', description: 'Design a distributed cache for a banking system where stale reads could cause double-spend. Handle cache coherence across 10 nodes with failover.', difficulty: 'hard', category: 'Caching', interviewCategory: 'CACHING_STRATEGIES', estimatedMinutes: 45, keyTopics: ['Cache coherence', 'Read-your-writes', 'Sticky sessions', 'Replication lag', 'Fallback strategy'], interviewerNotes: 'Probe for: read-your-writes consistency via session affinity or version checks, replication lag handling, circuit breaker to DB on cache failure, when to skip cache entirely.' },
];

const NLP_QUESTIONS: QuestionData[] = [
  { slug: 'nlp-embeddings', title: 'Explain Tokenization and Word Embeddings', description: 'Explain how text is tokenized, why word embeddings work, and the difference between Word2Vec, GloVe, and contextual embeddings like BERT.', difficulty: 'easy', category: 'NLP', interviewCategory: 'NLP', estimatedMinutes: 30, keyTopics: ['Tokenization', 'Word2Vec', 'BERT', 'Contextual embeddings', 'Subword tokenization'], interviewerNotes: 'Probe for: subword tokenization (BPE), static vs contextual embeddings, why context matters for polysemous words, embedding space properties (king-man+woman=queen).' },
  { slug: 'nlp-text-classification', title: 'Design a Text Classification System', description: 'Design a production system to classify customer support tickets into 50 categories at 1000/sec with high accuracy and explainability.', difficulty: 'medium', category: 'NLP', interviewCategory: 'NLP', estimatedMinutes: 40, keyTopics: ['Fine-tuning', 'Inference latency', 'Class imbalance', 'Confidence threshold', 'Model versioning'], interviewerNotes: 'Probe for: fine-tuning vs training from scratch, distillation for latency, handling class imbalance, confidence threshold for human fallback, A/B testing model versions.' },
  { slug: 'nlp-rag-system', title: 'Design a Production RAG System', description: 'Design a Retrieval-Augmented Generation system for a legal document Q&A product: embedding, retrieval, reranking, generation, and evaluation.', difficulty: 'hard', category: 'NLP', interviewCategory: 'NLP', estimatedMinutes: 45, keyTopics: ['RAG', 'Vector search', 'Reranking', 'Chunking strategy', 'Hallucination evaluation'], interviewerNotes: 'Probe for: chunking strategy (semantic vs fixed), embedding model choice, hybrid search (dense+sparse), reranker for relevance, hallucination detection, evaluation metrics (RAGAS).' },
];

const MLOPS_QUESTIONS: QuestionData[] = [
  { slug: 'mlops-model-versioning', title: 'ML Model Versioning and Registry', description: 'Design a model registry and versioning system for a team training 20 models/week with reproducibility and rollback requirements.', difficulty: 'easy', category: 'MLOps', interviewCategory: 'MLOPS', estimatedMinutes: 30, keyTopics: ['Model registry', 'Experiment tracking', 'Reproducibility', 'Artifact versioning', 'MLflow'], interviewerNotes: 'Probe for: experiment tracking (params, metrics, artifacts), model lineage, reproducibility via dataset + code + env versioning, promotion workflow (staging → production).' },
  { slug: 'mlops-cicd-pipeline', title: 'ML Training and Deployment Pipeline', description: 'Design a CI/CD pipeline for an ML model: data validation, training, evaluation, shadow deployment, and canary rollout.', difficulty: 'medium', category: 'MLOps', interviewCategory: 'MLOPS', estimatedMinutes: 40, keyTopics: ['ML pipeline', 'Data validation', 'Model evaluation gates', 'Shadow mode', 'Canary deployment'], interviewerNotes: 'Probe for: data schema validation before training, evaluation gate (must beat baseline), shadow mode before live traffic, canary with automated rollback trigger.' },
  { slug: 'mlops-model-monitoring', title: 'Design Model Monitoring and Retraining System', description: 'Design a monitoring system that detects data drift, concept drift, and performance degradation, then triggers automated retraining.', difficulty: 'hard', category: 'MLOps', interviewCategory: 'MLOPS', estimatedMinutes: 45, keyTopics: ['Data drift', 'Concept drift', 'PSI', 'Prediction monitoring', 'Retraining triggers'], interviewerNotes: 'Probe for: PSI for feature drift, performance decay on labeled holdout, concept drift vs data drift distinction, retraining trigger thresholds, champion-challenger evaluation.' },
];

const GENERATIVE_AI_QUESTIONS: QuestionData[] = [
  { slug: 'gen-ai-transformer', title: 'Explain Transformer Architecture', description: 'Explain self-attention, positional encoding, and how transformer architecture enables LLMs. Compare encoder-only, decoder-only, and encoder-decoder variants.', difficulty: 'easy', category: 'Generative AI', interviewCategory: 'GENERATIVE_AI', estimatedMinutes: 30, keyTopics: ['Self-attention', 'Positional encoding', 'BERT vs GPT', 'Encoder-decoder', 'Scaling laws'], interviewerNotes: 'Probe for: why attention is O(n²), positional encoding purpose, BERT for understanding vs GPT for generation, why scale matters (emergent abilities).' },
  { slug: 'gen-ai-prompt-engineering', title: 'Design a Prompt Engineering Strategy', description: 'Design a prompt engineering strategy for a customer service automation system that needs consistent, safe, and accurate responses from an LLM.', difficulty: 'medium', category: 'Generative AI', interviewCategory: 'GENERATIVE_AI', estimatedMinutes: 40, keyTopics: ['System prompts', 'Few-shot examples', 'Chain-of-thought', 'Output validation', 'Jailbreak prevention'], interviewerNotes: 'Probe for: system prompt for persona/guardrails, few-shot for consistent format, CoT for reasoning tasks, output validation/parsing, adversarial input handling.' },
  { slug: 'gen-ai-product-rag', title: 'Design an LLM-Powered Product Feature', description: 'Design a production AI assistant feature using RAG: architecture, latency constraints, cost optimization, safety filters, and evaluation framework.', difficulty: 'hard', category: 'Generative AI', interviewCategory: 'GENERATIVE_AI', estimatedMinutes: 45, keyTopics: ['RAG architecture', 'Latency optimization', 'Cost per query', 'Safety filtering', 'Evaluation'], interviewerNotes: 'Probe for: streaming for perceived latency, semantic caching, model selection for cost/quality, input/output safety classifiers, evaluation beyond BLEU (human eval, LLM-as-judge).' },
];

// ─── Batch 2: Web Development Branch ────────────────────────────────

const WEB_PERFORMANCE_QUESTIONS: QuestionData[] = [
  { slug: 'web-perf-core-vitals', title: 'Diagnose Core Web Vitals Failures', description: 'Your page has LCP 8s, CLS 0.3, INP 400ms. Walk through diagnosing root causes and specific fixes for each metric.', difficulty: 'easy', category: 'Web Performance', interviewCategory: 'WEB_PERFORMANCE', estimatedMinutes: 30, keyTopics: ['LCP', 'CLS', 'INP', 'Render-blocking resources', 'Image optimization'], interviewerNotes: 'Probe for: LCP causes (large images, TTFB), CLS causes (images without dimensions), INP causes (long main-thread tasks), specific fix for each.' },
  { slug: 'web-perf-audit', title: 'Performance Audit of a 12-Second Page', description: 'A product page takes 12s to interactive on 3G. Describe your complete audit methodology and top 5 interventions.', difficulty: 'medium', category: 'Web Performance', interviewCategory: 'WEB_PERFORMANCE', estimatedMinutes: 40, keyTopics: ['Critical rendering path', 'Code splitting', 'Resource hints', 'Lazy loading', 'HTTP/2'], interviewerNotes: 'Probe for: waterfall analysis, render-blocking CSS/JS, unused JS via coverage tool, image format/size, preconnect/preload hints.' },
  { slug: 'web-perf-rum-system', title: 'Design a Real User Monitoring System', description: 'Design a RUM system tracking Core Web Vitals across 10M page views/day, segmented by device/region, with regression alerting.', difficulty: 'hard', category: 'Web Performance', interviewCategory: 'WEB_PERFORMANCE', estimatedMinutes: 45, keyTopics: ['PerformanceObserver API', 'Sampling', 'P75/P95 percentiles', 'Anomaly detection', 'Synthetic vs RUM'], interviewerNotes: 'Probe for: PerformanceObserver for CWV collection, sampling strategy, p75 not mean, URL pattern segmentation, regression detection algorithm.' },
];

const ACCESSIBILITY_QUESTIONS: QuestionData[] = [
  { slug: 'a11y-form-wcag', title: 'Make a Form WCAG 2.1 AA Compliant', description: 'A form has no labels, poor contrast, and is keyboard-inaccessible. Walk through every fix required to meet WCAG 2.1 AA.', difficulty: 'easy', category: 'Accessibility', interviewCategory: 'ACCESSIBILITY', estimatedMinutes: 30, keyTopics: ['WCAG 2.1', 'ARIA labels', 'Color contrast', 'Keyboard navigation', 'Focus management'], interviewerNotes: 'Probe for: visible labels not placeholders, 4.5:1 contrast ratio, logical tab order, programmatic error association, aria-live for dynamic errors.' },
  { slug: 'a11y-modal-audit', title: 'Accessibility Audit of a Modal Dialog', description: 'Audit a modal with no focus trap, no escape key, no ARIA, and background content still in tab order.', difficulty: 'medium', category: 'Accessibility', interviewCategory: 'ACCESSIBILITY', estimatedMinutes: 40, keyTopics: ['Focus trap', 'aria-modal', 'role=dialog', 'Keyboard patterns', 'Screen reader testing'], interviewerNotes: 'Probe for: focus trap implementation (inert attr or focus loop), role=dialog + aria-labelledby, Escape key handler, focus return on close, hiding background via aria-modal.' },
  { slug: 'a11y-component-library', title: 'Design an Accessible-by-Default Component Library', description: 'Design a component library where 50 engineers produce accessible output without each being an a11y expert.', difficulty: 'hard', category: 'Accessibility', interviewCategory: 'ACCESSIBILITY', estimatedMinutes: 45, keyTopics: ['Accessible primitives', 'axe-core in CI', 'Required label API', 'ARIA patterns', 'Documentation'], interviewerNotes: 'Probe for: accessible primitives as building blocks, axe in CI pipeline, required prop APIs enforcing accessibility, Storybook a11y addon, screen reader testing in review checklist.' },
];

const GRAPHQL_QUESTIONS: QuestionData[] = [
  { slug: 'graphql-vs-rest-choice', title: 'When to Choose GraphQL Over REST', description: 'Compare GraphQL and REST for a mobile app + web dashboard sharing one backend, covering over-fetching, caching, versioning, and tooling.', difficulty: 'easy', category: 'GraphQL', interviewCategory: 'GRAPHQL', estimatedMinutes: 30, keyTopics: ['Over-fetching', 'N+1 problem', 'DataLoader', 'HTTP caching', 'Schema as contract'], interviewerNotes: 'Probe for: N+1 and DataLoader solution, GraphQL cache complexity vs REST HTTP cache, when REST is simpler (simple CRUD, public API), type system benefits.' },
  { slug: 'graphql-schema-ecommerce', title: 'Design a GraphQL Schema for E-Commerce', description: 'Design a GraphQL schema for products, orders, users, reviews with pagination, mutations, and real-time order status.', difficulty: 'medium', category: 'GraphQL', interviewCategory: 'GRAPHQL', estimatedMinutes: 40, keyTopics: ['Relay pagination', 'Mutation result types', 'Subscriptions', 'Nullable design', 'Input types'], interviewerNotes: 'Probe for: cursor not offset pagination, union result types for mutation errors, subscription for real-time, nullable vs non-null field decisions.' },
  { slug: 'graphql-federation-arch', title: 'Design a GraphQL Federation Architecture', description: 'Unify 8 microservice GraphQL APIs into a federated supergraph while maintaining team subgraph ownership.', difficulty: 'hard', category: 'GraphQL', interviewCategory: 'GRAPHQL', estimatedMinutes: 45, keyTopics: ['Apollo Federation', 'Entity references', '@key directive', 'Schema composition', 'Subgraph failures'], interviewerNotes: 'Probe for: Federation vs schema stitching trade-offs, entity extensions, @key for cross-service references, router query planning, handling partial failures.' },
];

const TYPESCRIPT_QUESTIONS: QuestionData[] = [
  { slug: 'ts-generic-api-client', title: 'Type-Safe API Client with Generics', description: 'Design a generic API client that infers response types from endpoint definitions with no "any" types.', difficulty: 'easy', category: 'TypeScript', interviewCategory: 'TYPESCRIPT', estimatedMinutes: 30, keyTopics: ['Generics', 'Type inference', 'Conditional types', 'Template literal types', 'Awaited<T>'], interviewerNotes: 'Probe for: generic return type based on input type, Awaited<T> for async, where type assertions are unavoidable and how to minimize them.' },
  { slug: 'ts-state-management-types', title: 'Type a Redux-Like State System', description: 'Type a state management system with actions, reducers, selectors, and middleware — fully typed with discriminated unions and no "any".', difficulty: 'medium', category: 'TypeScript', interviewCategory: 'TYPESCRIPT', estimatedMinutes: 40, keyTopics: ['Discriminated unions', 'Mapped types', 'infer keyword', 'ReturnType', 'StrictNullChecks'], interviewerNotes: 'Probe for: discriminated union actions (literal type field), infer in conditional types, mapped types for selectors, strictNullChecks impact on state shape.' },
  { slug: 'ts-plugin-system', title: 'Type-Safe Plugin Architecture', description: 'Design a plugin system where third-party plugins extend host types, events, and config — all type-safe without casting.', difficulty: 'hard', category: 'TypeScript', interviewCategory: 'TYPESCRIPT', estimatedMinutes: 45, keyTopics: ['Declaration merging', 'Module augmentation', 'Branded types', 'Variadic tuples', 'Type system limits'], interviewerNotes: 'Probe for: interface merging for plugin extension, module augmentation for external modules, branded types for type-safe IDs, when to use unknown vs any.' },
];

// ─── Batch 2b: Mobile Development Branch ────────────────────────────

const FLUTTER_QUESTIONS: QuestionData[] = [
  { slug: 'flutter-widget-tree', title: 'Flutter Widget Tree and State Management', description: 'Explain the Flutter widget tree, the difference between StatefulWidget and StatelessWidget, and when to use Provider vs Riverpod vs Bloc.', difficulty: 'easy', category: 'Flutter', interviewCategory: 'FLUTTER', estimatedMinutes: 30, keyTopics: ['Widget tree', 'StatefulWidget', 'BuildContext', 'Provider', 'Riverpod'], interviewerNotes: 'Probe for: widget immutability, rebuild efficiency, lifting state vs state management library, when local state is enough vs global state.' },
  { slug: 'flutter-app-architecture', title: 'Design a Flutter App Architecture', description: 'Design the architecture for a Flutter e-commerce app with offline support, feature modules, and testable business logic separated from UI.', difficulty: 'medium', category: 'Flutter', interviewCategory: 'FLUTTER', estimatedMinutes: 40, keyTopics: ['Clean architecture', 'Repository pattern', 'Riverpod', 'Offline-first', 'Feature modules'], interviewerNotes: 'Probe for: layering (presentation/domain/data), repository pattern for data sources, offline-first with Hive/SQLite, feature module boundaries.' },
  { slug: 'flutter-animation-system', title: 'Design a Complex Animation System in Flutter', description: 'Design a reusable animation framework for coordinated page transitions, micro-interactions, and physics-based animations in a Flutter app.', difficulty: 'hard', category: 'Flutter', interviewCategory: 'FLUTTER', estimatedMinutes: 45, keyTopics: ['AnimationController', 'Hero animations', 'Custom painter', 'Physics simulations', 'Performance profiling'], interviewerNotes: 'Probe for: AnimationController lifecycle, Hero for shared element transitions, CustomPainter for complex animations, avoiding rebuilds with AnimatedBuilder, profiling with Flutter DevTools.' },
];

const REACT_NATIVE_QUESTIONS: QuestionData[] = [
  { slug: 'rn-bridge-architecture', title: 'Explain the React Native Architecture', description: 'Explain the old bridge and new JSI/Fabric architecture in React Native. When does bridge overhead become a problem and how do you mitigate it?', difficulty: 'easy', category: 'React Native', interviewCategory: 'REACT_NATIVE', estimatedMinutes: 30, keyTopics: ['JS bridge', 'JSI', 'Fabric', 'Native modules', 'TurboModules'], interviewerNotes: 'Probe for: old async serialization bridge vs JSI direct C++ access, when serialization cost matters (high-frequency interactions), TurboModules and Fabric in new arch.' },
  { slug: 'rn-navigation-design', title: 'Design Navigation for a Complex React Native App', description: 'Design navigation architecture for a super-app with tabs, deep linking, modals, auth gates, and nested navigation.', difficulty: 'medium', category: 'React Native', interviewCategory: 'REACT_NATIVE', estimatedMinutes: 40, keyTopics: ['React Navigation', 'Deep linking', 'Auth flow', 'Nested navigators', 'Screen lifecycle'], interviewerNotes: 'Probe for: navigator nesting strategy, deep link URL schema, auth gate pattern (conditional root navigator), screen lifecycle for data refresh, navigation state persistence.' },
  { slug: 'rn-native-module', title: 'Build a Native Module for React Native', description: 'Design and implement a native module bridging a platform-specific Bluetooth BLE library to React Native with proper error handling and event emitting.', difficulty: 'hard', category: 'React Native', interviewCategory: 'REACT_NATIVE', estimatedMinutes: 45, keyTopics: ['Native modules', 'Event emitters', 'Promises vs callbacks', 'Thread model', 'Android/iOS parity'], interviewerNotes: 'Probe for: module threading (don\'t block JS thread), NativeEventEmitter for continuous events, platform parity strategy, codegen for new architecture.' },
];

const MOBILE_ARCHITECTURE_QUESTIONS: QuestionData[] = [
  { slug: 'mobile-arch-patterns', title: 'Compare MVC, MVP, and MVVM for Mobile', description: 'Compare MVC, MVP, and MVVM for a mobile checkout screen. Explain testability implications and when each pattern is appropriate.', difficulty: 'easy', category: 'Mobile Architecture', interviewCategory: 'MOBILE_ARCHITECTURE', estimatedMinutes: 30, keyTopics: ['MVC', 'MVP', 'MVVM', 'Testability', 'Data binding'], interviewerNotes: 'Probe for: MVC tight coupling on iOS, MVP for unit-testable presenter, MVVM data binding benefits, why ViewModels survive configuration changes on Android.' },
  { slug: 'mobile-clean-arch', title: 'Clean Architecture for a Mobile App', description: 'Design a clean architecture for a mobile banking app with clear layer separation, dependency rules, and testable domain logic.', difficulty: 'medium', category: 'Mobile Architecture', interviewCategory: 'MOBILE_ARCHITECTURE', estimatedMinutes: 40, keyTopics: ['Clean architecture', 'Use cases', 'Repository pattern', 'Dependency rule', 'Domain layer'], interviewerNotes: 'Probe for: dependency rule (inner layers know nothing of outer), use case per user intent, repository abstraction for data source swapping, pure domain layer with no platform imports.' },
  { slug: 'mobile-modular-arch', title: 'Design a Modular Mobile App Architecture', description: 'Design a modular architecture for a super-app with 12 independent feature teams, shared design system, and independent feature delivery.', difficulty: 'hard', category: 'Mobile Architecture', interviewCategory: 'MOBILE_ARCHITECTURE', estimatedMinutes: 45, keyTopics: ['Feature modules', 'Dynamic delivery', 'API contracts', 'Dependency graph', 'Gradle modules'], interviewerNotes: 'Probe for: module dependency graph (no circular deps), public API contracts between modules, dynamic feature modules for app size, shared core vs feature-specific code split.' },
];

const MOBILE_CI_CD_QUESTIONS: QuestionData[] = [
  { slug: 'mobile-cicd-fastlane', title: 'Set Up Mobile CI with Fastlane', description: 'Set up an automated iOS/Android build and deployment pipeline using Fastlane. Cover signing, testing, and beta distribution.', difficulty: 'easy', category: 'Mobile CI/CD', interviewCategory: 'MOBILE_CI_CD', estimatedMinutes: 30, keyTopics: ['Fastlane', 'Code signing', 'TestFlight', 'Google Play', 'Keystore management'], interviewerNotes: 'Probe for: match for certificate management, lane structure, parallel iOS/Android pipelines, environment-specific configs, secure secrets storage.' },
  { slug: 'mobile-cicd-pipeline', title: 'Design a Full Mobile CI/CD Pipeline', description: 'Design a CI/CD pipeline for a React Native app: lint, test, build, sign, distribute to QA, and promote to production with manual approval.', difficulty: 'medium', category: 'Mobile CI/CD', interviewCategory: 'MOBILE_CI_CD', estimatedMinutes: 40, keyTopics: ['Pipeline stages', 'Artifact management', 'Manual gates', 'Environment promotion', 'Build matrix'], interviewerNotes: 'Probe for: parallel platform builds, artifact signing separation, environment-specific .env, QA distribution via Firebase App Distribution, staged production rollout.' },
  { slug: 'mobile-cicd-multi-variant', title: 'Release Process for Multiple App Variants', description: 'Design a release process for an app with 5 white-label variants, each with different branding, features, and store listings.', difficulty: 'hard', category: 'Mobile CI/CD', interviewCategory: 'MOBILE_CI_CD', estimatedMinutes: 45, keyTopics: ['Product flavors', 'Build variants', 'Feature flags', 'Store automation', 'Rollout strategy'], interviewerNotes: 'Probe for: Gradle product flavors vs separate repos, feature flag per variant, automated store listing update, per-variant crash monitoring, coordinated rollout across variants.' },
];

// ─── Batch 1: Fundamentals ───────────────────────────────────────────

const ALGORITHMS_QUESTIONS: QuestionData[] = [
  { slug: 'algo-binary-search', title: 'Implement Binary Search', description: 'Implement binary search on a sorted array. Handle edge cases and compare iterative vs recursive approaches with complexity analysis.', difficulty: 'easy', category: 'Algorithms', interviewCategory: 'ALGORITHMS', estimatedMinutes: 30, keyTopics: ['Binary search', 'O(log n)', 'Loop invariant', 'Off-by-one'], interviewerNotes: 'Probe for: mid-point overflow (low+(high-low)/2), duplicate handling, when recursion depth becomes a problem.' },
  { slug: 'algo-graph-bfs-dfs', title: 'BFS vs DFS: Shortest Path in a Social Graph', description: 'Implement BFS and DFS on a social network graph and explain which to use for shortest-path vs cycle detection with concrete trade-offs.', difficulty: 'medium', category: 'Algorithms', interviewCategory: 'ALGORITHMS', estimatedMinutes: 40, keyTopics: ['BFS', 'DFS', 'Shortest path', 'Space complexity', 'Topological sort'], interviewerNotes: 'Probe for: BFS O(width) vs DFS O(depth) space, BFS for unweighted shortest path, DFS for topological sort and cycle detection, visited set requirement.' },
  { slug: 'algo-dp-coin-change', title: 'Dynamic Programming: Coin Change', description: 'Solve coin change with top-down memoization and bottom-up tabulation. Analyze complexity and optimize space from 2D to 1D.', difficulty: 'hard', category: 'Algorithms', interviewCategory: 'ALGORITHMS', estimatedMinutes: 45, keyTopics: ['DP', 'Memoization', 'Tabulation', 'Optimal substructure', 'Unbounded knapsack'], interviewerNotes: 'Probe for: identifying overlapping subproblems, recurrence relation, space optimization, recognizing unbounded knapsack variant.' },
];

const OOP_QUESTIONS: QuestionData[] = [
  { slug: 'oop-solid-payment', title: 'Apply SOLID to a Payment Processor', description: 'Refactor a monolithic PaymentProcessor class with Stripe/PayPal/bank logic in one if-else block, applying each SOLID principle.', difficulty: 'easy', category: 'OOP', interviewCategory: 'OOP', estimatedMinutes: 30, keyTopics: ['SOLID', 'SRP', 'OCP', 'Dependency inversion', 'Strategy pattern'], interviewerNotes: 'Probe for: Strategy pattern emergence, DIP against an interface, OCP to add new processors without touching existing, SRP per class.' },
  { slug: 'oop-parking-lot-design', title: 'Design a Parking Lot with OOP', description: 'Design a multi-story parking lot model for different vehicle types, hourly billing, and handicap spots using proper OOP principles.', difficulty: 'medium', category: 'OOP', interviewCategory: 'OOP', estimatedMinutes: 40, keyTopics: ['Class hierarchy', 'Composition', 'Factory', 'Polymorphism', 'Concurrency'], interviewerNotes: 'Probe for: Vehicle and ParkingSpot hierarchies, Factory for spot assignment, Strategy for billing, how they handle concurrent entry/exit.' },
  { slug: 'oop-entity-component', title: 'Entity Component System for a Game Engine', description: 'Design a component-based entity system that avoids deep inheritance hierarchies and solves the diamond problem.', difficulty: 'hard', category: 'OOP', interviewCategory: 'OOP', estimatedMinutes: 45, keyTopics: ['ECS', 'Composition over inheritance', 'Diamond problem', 'Interface segregation', 'Data locality'], interviewerNotes: 'Probe for: why deep inheritance fails, entities as IDs, components as pure data, systems as behavior, cache locality performance.' },
];

const FUNCTIONAL_PROGRAMMING_QUESTIONS: QuestionData[] = [
  { slug: 'fp-pure-functions-refactor', title: 'Refactor Stateful Code to Pure Functions', description: 'Refactor a function that mutates global state into a pure implementation. Explain referential transparency and testability benefits.', difficulty: 'easy', category: 'Functional Programming', interviewCategory: 'FUNCTIONAL_PROGRAMMING', estimatedMinutes: 30, keyTopics: ['Pure functions', 'Immutability', 'Side effects', 'Referential transparency'], interviewerNotes: 'Probe for: what makes a function impure, isolating I/O to edges, how purity enables memoization and parallelism.' },
  { slug: 'fp-hof-pipeline', title: 'Implement Map, Filter, Reduce from Scratch', description: 'Implement the three core HOFs without builtins, then use them to process orders: filter cancellations, sum revenue, group by customer.', difficulty: 'medium', category: 'Functional Programming', interviewCategory: 'FUNCTIONAL_PROGRAMMING', estimatedMinutes: 40, keyTopics: ['Higher-order functions', 'Reduce as primitive', 'Currying', 'Partial application', 'Compose vs pipe'], interviewerNotes: 'Probe for: reduce as the primitive from which map/filter derive, compose vs pipe ordering, currying vs partial application distinction.' },
  { slug: 'fp-reactive-stream', title: 'Functional Reactive Sensor Data Pipeline', description: 'Design a reactive pipeline for real-time sensor data: filter noise, transform, window-aggregate, and alert — all without mutation.', difficulty: 'hard', category: 'Functional Programming', interviewCategory: 'FUNCTIONAL_PROGRAMMING', estimatedMinutes: 45, keyTopics: ['Observables', 'Monads', 'Backpressure', 'Stream composition', 'Error channels'], interviewerNotes: 'Probe for: Observable as monad, flatMap for async composition, backpressure strategies, error propagation without exceptions.' },
];

const CONCURRENCY_QUESTIONS: QuestionData[] = [
  { slug: 'concurrency-race-condition', title: 'Diagnose and Fix a Bank Account Race Condition', description: 'A bank system allows concurrent withdrawals and sometimes produces negative balances. Identify the critical section and fix using appropriate synchronization.', difficulty: 'easy', category: 'Concurrency', interviewCategory: 'CONCURRENCY', estimatedMinutes: 30, keyTopics: ['Race condition', 'Critical section', 'Mutex', 'Atomic operations', 'Compare-and-swap'], interviewerNotes: 'Probe for: read-modify-write race, mutex vs spinlock trade-off, optimistic vs pessimistic locking, CAS for lock-free updates.' },
  { slug: 'concurrency-bounded-queue', title: 'Thread-Safe Bounded Producer-Consumer Queue', description: 'Implement a bounded blocking queue that parks producers when full and consumers when empty, with graceful shutdown.', difficulty: 'medium', category: 'Concurrency', interviewCategory: 'CONCURRENCY', estimatedMinutes: 40, keyTopics: ['Producer-consumer', 'Condition variables', 'Spurious wakeup', 'Monitor pattern', 'Deadlock prevention'], interviewerNotes: 'Probe for: two condition variables (not-full, not-empty), while not if for spurious wakeups, notify vs notifyAll, shutdown signal handling.' },
  { slug: 'concurrency-web-crawler', title: 'Design a Concurrent Web Crawler', description: 'Design a multi-threaded crawler for 1M pages with duplicate URL detection, per-domain rate limiting, and error recovery.', difficulty: 'hard', category: 'Concurrency', interviewCategory: 'CONCURRENCY', estimatedMinutes: 45, keyTopics: ['Thread pool sizing', 'ConcurrentHashMap', 'Work stealing', 'Back-pressure', 'Domain rate limiting'], interviewerNotes: 'Probe for: I/O-bound thread pool sizing (more than CPU count), ConcurrentHashMap for visited URLs, per-domain throttle without global lock, timeout and retry strategy.' },
];

const DATABASES_FUNDAMENTALS_QUESTIONS: QuestionData[] = [
  { slug: 'db-acid-properties', title: 'ACID Properties and When to Sacrifice Them', description: 'Explain each ACID property with a banking example, then describe real scenarios where you would relax each property and justify why.', difficulty: 'easy', category: 'Database Fundamentals', interviewCategory: 'DATABASES_FUNDAMENTALS', estimatedMinutes: 30, keyTopics: ['ACID', 'Isolation levels', 'Dirty reads', 'BASE', 'WAL'], interviewerNotes: 'Probe for: isolation levels and read anomalies at each level, when eventual consistency is acceptable vs dangerous, WAL for durability.' },
  { slug: 'db-index-optimization', title: 'Index Strategy for a Slow Multi-Join Query', description: 'A query joining users, orders, and products with WHERE, ORDER BY, GROUP BY takes 30s. Walk through analysis and optimization.', difficulty: 'medium', category: 'Database Fundamentals', interviewCategory: 'DATABASES_FUNDAMENTALS', estimatedMinutes: 40, keyTopics: ['B-tree index', 'Composite index', 'EXPLAIN plan', 'Covering index', 'Index selectivity'], interviewerNotes: 'Probe for: EXPLAIN plan reading, equality-before-range in composite indexes, covering index to avoid heap lookup, write overhead trade-off.' },
  { slug: 'db-multi-tenant-arch', title: 'Multi-Tenant Database Architecture for SaaS', description: 'Design database architecture for 10,000 tenants (10–10,000 users each). Compare row-level, schema-per-tenant, and DB-per-tenant isolation.', difficulty: 'hard', category: 'Database Fundamentals', interviewCategory: 'DATABASES_FUNDAMENTALS', estimatedMinutes: 45, keyTopics: ['Multi-tenancy', 'Row-level security', 'Schema isolation', 'Connection pooling', 'GDPR residency'], interviewerNotes: 'Probe for: row-level (cheapest, noisy neighbor, RLS policy), schema-per-tenant (migration complexity), DB-per-tenant (isolation cost), hybrid tiering by size.' },
];

const CLEAN_CODE_QUESTIONS: QuestionData[] = [
  { slug: 'clean-code-smells', title: 'Identify and Fix Code Smells in a Legacy Function', description: 'Review a 200-line function with multiple responsibilities, magic numbers, deep nesting, and misleading names. Prioritize and apply refactors.', difficulty: 'easy', category: 'Clean Code', interviewCategory: 'CLEAN_CODE', estimatedMinutes: 30, keyTopics: ['Code smells', 'Extract method', 'Magic numbers', 'Naming', 'Cyclomatic complexity'], interviewerNotes: 'Probe for: tests-before-refactor rule, extract meaningful methods not just reduce line count, named constants over comments, when to refactor vs rewrite.' },
  { slug: 'clean-code-legacy-intro', title: 'Introduce Clean Code to a Legacy Codebase', description: 'You join a team with 5-year-old spaghetti code, no tests, tight deadlines. How do you introduce clean code practices without halting delivery?', difficulty: 'medium', category: 'Clean Code', interviewCategory: 'CLEAN_CODE', estimatedMinutes: 40, keyTopics: ['Strangler fig', 'Boy scout rule', 'Characterization tests', 'Technical debt', 'Incremental refactoring'], interviewerNotes: 'Probe for: characterization tests as safety net, strangler fig for big modules, boy scout rule for incremental improvement, making the business case for refactoring.' },
  { slug: 'clean-code-review-gates', title: 'Design a Code Quality Gate System', description: 'Design a code review process and CI quality gates for a 20-person team that catches architectural issues without creating bottlenecks.', difficulty: 'hard', category: 'Clean Code', interviewCategory: 'CLEAN_CODE', estimatedMinutes: 45, keyTopics: ['Code review', 'Static analysis', 'Coverage thresholds', 'ADR', 'Review SLA'], interviewerNotes: 'Probe for: automated (lint, static analysis, coverage) vs human review scope, ADR for architectural decisions, reviewer rotation, SLA to prevent bottlenecks.' },
];

const SOFTWARE_ENGINEERING_QUESTIONS: QuestionData[] = [
  { slug: 'swe-sdlc-comparison', title: 'Choose an SDLC Model for a New Product', description: 'Compare Waterfall, Agile, and Lean Startup for a startup building its first product. How does your recommendation change for a regulated industry?', difficulty: 'easy', category: 'Software Engineering', interviewCategory: 'SOFTWARE_ENGINEERING', estimatedMinutes: 30, keyTopics: ['SDLC', 'Waterfall', 'Agile', 'Lean Startup', 'Regulated industries'], interviewerNotes: 'Probe for: Waterfall for fixed-requirement regulated systems, Agile for iterative discovery, Lean Startup for hypothesis-driven products, compliance intersecting with agility.' },
  { slug: 'swe-requirements-workshop', title: 'Lead a Requirements Gathering Workshop', description: 'Walk through how you would gather, document, and validate requirements for a checkout redesign from business, design, and engineering stakeholders.', difficulty: 'medium', category: 'Software Engineering', interviewCategory: 'SOFTWARE_ENGINEERING', estimatedMinutes: 40, keyTopics: ['Event storming', 'User stories', 'Acceptance criteria', 'NFR', 'Stakeholder alignment'], interviewerNotes: 'Probe for: event storming/story mapping for discovery, NFR identification (performance, security), handling conflicting stakeholder priorities, DoD vs DoR.' },
  { slug: 'swe-arch-review-process', title: 'Design a Lightweight Architecture Review Process', description: 'Design an architecture review process for a fast-moving team that catches major mistakes without becoming a bureaucratic bottleneck.', difficulty: 'hard', category: 'Software Engineering', interviewCategory: 'SOFTWARE_ENGINEERING', estimatedMinutes: 45, keyTopics: ['ADR', 'RFC process', 'Review triggers', 'Tech debt governance', 'Engineering culture'], interviewerNotes: 'Probe for: threshold-based review triggers, async RFC process, separating must-review from should-review, how to handle deadline pressure.' },
];

const COMPUTER_NETWORKS_QUESTIONS: QuestionData[] = [
  { slug: 'networks-tcp-vs-udp', title: 'TCP vs UDP for a Multiplayer Game', description: 'A game needs 60/s position updates and reliable chat. Choose protocols for each use case and explain key TCP reliability mechanisms.', difficulty: 'easy', category: 'Computer Networks', interviewCategory: 'COMPUTER_NETWORKS', estimatedMinutes: 30, keyTopics: ['TCP', 'UDP', 'Reliability', 'Head-of-line blocking', 'QUIC'], interviewerNotes: 'Probe for: TCP for reliability-critical data, UDP for latency-sensitive state, QUIC as modern alternative, TCP HOL blocking problem, NAT traversal for UDP.' },
  { slug: 'networks-cdn-architecture', title: 'Design a Global CDN Strategy for Video Streaming', description: 'Design CDN and caching architecture for a streaming platform serving 10M global users with peak load across timezones.', difficulty: 'medium', category: 'Computer Networks', interviewCategory: 'COMPUTER_NETWORKS', estimatedMinutes: 40, keyTopics: ['CDN', 'Anycast routing', 'Edge caching', 'Cache-Control', 'Origin shield'], interviewerNotes: 'Probe for: PoP placement, anycast DNS routing, cache hierarchy (edge→regional→origin shield), cache key design, long-tail vs popular content strategies.' },
  { slug: 'networks-zero-trust', title: 'Design a Zero-Trust Network Architecture', description: 'Migrate 500 employees and 20 microservices from VPN-based perimeter to zero-trust across 3 cloud regions.', difficulty: 'hard', category: 'Computer Networks', interviewCategory: 'COMPUTER_NETWORKS', estimatedMinutes: 45, keyTopics: ['Zero trust', 'mTLS', 'SPIFFE/SPIRE', 'Microsegmentation', 'Device posture'], interviewerNotes: 'Probe for: identity over network location, mTLS for service-to-service, workload identity, device posture checks, comparison with VPN limitations.' },
];

const CROSS_PLATFORM_QUESTIONS: QuestionData[] = [
  { slug: 'cross-platform-framework-choice', title: 'React Native vs Flutter for a B2B App', description: 'Compare React Native and Flutter across performance, native integration, and maintainability for an enterprise B2B iOS/Android app.', difficulty: 'easy', category: 'Cross-Platform', interviewCategory: 'CROSS_PLATFORM', estimatedMinutes: 30, keyTopics: ['React Native', 'Flutter', 'JS bridge', 'Dart', 'Native modules'], interviewerNotes: 'Probe for: RN bridge overhead vs Flutter Skia rendering, team skills (JS vs Dart), native module ecosystem, Flutter pixel-perfect consistency, RN Web sharing.' },
  { slug: 'cross-platform-auth', title: 'Cross-Platform OAuth2 Authentication', description: 'Design secure auth for iOS, Android, and Web using OAuth2/OIDC with biometric unlock, token refresh, and secure storage per platform.', difficulty: 'medium', category: 'Cross-Platform', interviewCategory: 'CROSS_PLATFORM', estimatedMinutes: 40, keyTopics: ['PKCE', 'Keychain/Keystore', 'Biometric unlock', 'Token refresh', 'Offline state'], interviewerNotes: 'Probe for: PKCE for mobile (no client secret), Keychain/Keystore for tokens, biometric as local gate not auth factor, silent refresh, offline JWT handling.' },
  { slug: 'cross-platform-perf', title: 'Optimize a Slow Cross-Platform App', description: 'The app has jank on Android, slow list scrolling on iOS, and large bundle on Web. Walk through a systematic optimization for each platform.', difficulty: 'hard', category: 'Cross-Platform', interviewCategory: 'CROSS_PLATFORM', estimatedMinutes: 45, keyTopics: ['Virtualized lists', 'Bundle splitting', 'Bridge batching', 'Const widgets', 'Platform profiling'], interviewerNotes: 'Probe for: FlatList/LazyColumn virtualization, RN bridge call batching, Flutter const widgets, Web code splitting, per-platform profiling tools, measuring before optimizing.' },
];

// ─── Missing Category Questions ─────────────────────────────────────

// Quality & Testing — Missing categories
const MANUAL_TESTING_QUESTIONS: QuestionData[] = [
  { slug: 'manual-test-plan', title: 'Create a Test Plan for a Banking App', description: 'Design a comprehensive manual test plan for a mobile banking app covering fund transfers, bill pay, and account management. Define test cases, priorities, and entry/exit criteria.', difficulty: 'easy', category: 'Manual Testing', interviewCategory: 'MANUAL_TESTING', estimatedMinutes: 30, keyTopics: ['Test plan', 'Test cases', 'Priority matrix', 'Entry/exit criteria', 'Traceability matrix'], interviewerNotes: 'Probe for: risk-based prioritization, positive vs negative test cases, boundary values, how to handle blocked tests, traceability to requirements.' },
  { slug: 'manual-exploratory-testing', title: 'Exploratory Testing Strategy for a New Feature', description: 'Design an exploratory testing approach for a newly released social media stories feature. Create test charters, timeboxes, and heuristics for effective exploration.', difficulty: 'medium', category: 'Manual Testing', interviewCategory: 'MANUAL_TESTING', estimatedMinutes: 35, keyTopics: ['Exploratory testing', 'Test charters', 'Session-based testing', 'Heuristics', 'Bug advocacy'], interviewerNotes: 'Probe for: difference between ad-hoc and exploratory, session-based test management, SFDIPOT heuristic, documenting findings, when exploratory beats scripted.' },
  { slug: 'manual-regression-strategy', title: 'Regression Testing Strategy for a Legacy System', description: 'Design a regression testing strategy for a 10-year-old ERP system with 500+ test cases, limited automation, and monthly releases. Optimize for coverage with constrained time.', difficulty: 'hard', category: 'Manual Testing', interviewCategory: 'MANUAL_TESTING', estimatedMinutes: 45, keyTopics: ['Regression selection', 'Risk-based testing', 'Test suite optimization', 'Impact analysis', 'Test debt'], interviewerNotes: 'Probe for: risk-based test selection, change impact analysis, test case retirement criteria, smoke vs full regression, balancing manual vs automated, measuring regression effectiveness.' },
];

const AUTOMATION_QUESTIONS: QuestionData[] = [
  { slug: 'automation-framework-design', title: 'Design a Test Automation Framework', description: 'Design a test automation framework for a web application using the Page Object Model pattern. Cover structure, reporting, and CI integration.', difficulty: 'easy', category: 'Test Automation', interviewCategory: 'AUTOMATION', estimatedMinutes: 30, keyTopics: ['Page Object Model', 'Test framework', 'Reporting', 'CI integration', 'Test data management'], interviewerNotes: 'Probe for: POM benefits (maintenance, readability), layer separation (pages, tests, utils), parallel execution, retry logic, meaningful assertions vs brittle checks.' },
  { slug: 'automation-strategy-roi', title: 'Build a Test Automation Strategy with ROI Analysis', description: 'Create an automation strategy for a team with 2000 manual test cases. Determine what to automate first, calculate ROI, and plan a 6-month roadmap.', difficulty: 'medium', category: 'Test Automation', interviewCategory: 'AUTOMATION', estimatedMinutes: 40, keyTopics: ['Automation ROI', 'Test pyramid', 'Automation candidates', 'Maintenance cost', 'Flaky test management'], interviewerNotes: 'Probe for: automation pyramid (unit > integration > E2E), criteria for automation candidates (frequency, stability, criticality), ROI formula, flaky test quarantine strategy.' },
  { slug: 'automation-scaling', title: 'Scale Test Automation for a Microservices Platform', description: 'Design a scalable test automation architecture for 30 microservices with contract testing, E2E testing, and parallel execution across environments.', difficulty: 'hard', category: 'Test Automation', interviewCategory: 'AUTOMATION', estimatedMinutes: 45, keyTopics: ['Contract testing', 'Parallel execution', 'Test environments', 'Service virtualization', 'Test orchestration'], interviewerNotes: 'Probe for: Pact for contract testing, service virtualization for dependencies, test data isolation in parallel, environment provisioning, shared vs dedicated test infra.' },
];

const API_TESTING_QUESTIONS: QuestionData[] = [
  { slug: 'api-testing-strategy', title: 'Design an API Testing Strategy', description: 'Design a comprehensive API testing strategy for a RESTful e-commerce API with 50+ endpoints. Cover functional, security, and performance testing layers.', difficulty: 'easy', category: 'API Testing', interviewCategory: 'API_TESTING', estimatedMinutes: 30, keyTopics: ['API test types', 'Request validation', 'Response verification', 'Authentication testing', 'Error handling'], interviewerNotes: 'Probe for: positive/negative/boundary testing, status code validation, schema validation, auth token testing, rate limit testing, idempotency verification.' },
  { slug: 'api-contract-testing', title: 'Implement Consumer-Driven Contract Testing', description: 'Design a consumer-driven contract testing approach for 10 microservices using Pact. Handle versioning, breaking changes, and CI/CD integration.', difficulty: 'medium', category: 'API Testing', interviewCategory: 'API_TESTING', estimatedMinutes: 40, keyTopics: ['Contract testing', 'Pact', 'Consumer-driven', 'Provider verification', 'Breaking change detection'], interviewerNotes: 'Probe for: consumer vs provider side, Pact broker for contract sharing, can-i-deploy check, pending pacts for new consumers, versioning strategy, WIP pacts.' },
  { slug: 'api-chaos-testing', title: 'API Resilience and Chaos Testing', description: 'Design chaos testing for a payment gateway API that must maintain 99.99% uptime. Test circuit breakers, retries, timeouts, and graceful degradation.', difficulty: 'hard', category: 'API Testing', interviewCategory: 'API_TESTING', estimatedMinutes: 45, keyTopics: ['Chaos engineering', 'Circuit breaker testing', 'Fault injection', 'Latency injection', 'Graceful degradation'], interviewerNotes: 'Probe for: Gremlin/LitmusChaos tooling, testing circuit breaker trip/recovery, latency injection for timeout testing, dependency failure simulation, blast radius control.' },
];

const PERFORMANCE_TESTING_QUESTIONS: QuestionData[] = [
  { slug: 'perf-test-plan', title: 'Design a Performance Test Plan', description: 'Create a performance testing plan for an e-commerce site expecting 100K concurrent users during Black Friday. Define load profiles, metrics, and acceptance criteria.', difficulty: 'easy', category: 'Performance Testing', interviewCategory: 'PERFORMANCE_TESTING', estimatedMinutes: 30, keyTopics: ['Load testing', 'Stress testing', 'Performance metrics', 'Think time', 'Ramp-up strategy'], interviewerNotes: 'Probe for: difference between load/stress/soak/spike tests, realistic user journey modeling, think time, ramp-up patterns, key metrics (response time, throughput, error rate).' },
  { slug: 'perf-bottleneck-analysis', title: 'Identify and Resolve Performance Bottlenecks', description: 'A web app has 5-second response times under load. Walk through systematic bottleneck identification using APM tools, profiling, and load test correlation.', difficulty: 'medium', category: 'Performance Testing', interviewCategory: 'PERFORMANCE_TESTING', estimatedMinutes: 40, keyTopics: ['APM tools', 'Profiling', 'Database slow queries', 'Connection pool exhaustion', 'Memory leaks'], interviewerNotes: 'Probe for: APM flame graphs, N+1 query detection, connection pool sizing, thread dump analysis, GC pauses, correlation between load test ramp and degradation point.' },
  { slug: 'perf-distributed-load', title: 'Design Distributed Load Testing Infrastructure', description: 'Design a distributed load testing infrastructure to simulate 1M concurrent users across multiple regions. Handle test orchestration, data collection, and real-time monitoring.', difficulty: 'hard', category: 'Performance Testing', interviewCategory: 'PERFORMANCE_TESTING', estimatedMinutes: 45, keyTopics: ['Distributed load generation', 'k6/Gatling/Locust', 'Real-time metrics', 'Coordinated omission', 'Test data generation'], interviewerNotes: 'Probe for: coordinated omission problem, HDR histograms vs averages, distributed test orchestration, realistic test data generation, cloud-based load generators, cost optimization.' },
];

const MOBILE_QA_QUESTIONS: QuestionData[] = [
  { slug: 'mobile-qa-strategy', title: 'Design a Mobile QA Strategy', description: 'Design a comprehensive QA strategy for a cross-platform mobile app (iOS + Android) covering device fragmentation, OS versions, and release cadence.', difficulty: 'easy', category: 'Mobile QA', interviewCategory: 'MOBILE_QA', estimatedMinutes: 30, keyTopics: ['Device matrix', 'OS version coverage', 'Emulator vs real device', 'Beta testing', 'Release testing'], interviewerNotes: 'Probe for: device/OS coverage matrix selection, emulator vs real device trade-offs, TestFlight/Firebase App Distribution for beta, crash reporting integration, rollout strategy.' },
  { slug: 'mobile-qa-automation', title: 'Mobile Test Automation Architecture', description: 'Design a mobile test automation architecture using Appium/Detox for 2 platforms. Handle flakiness, device farms, and visual regression testing.', difficulty: 'medium', category: 'Mobile QA', interviewCategory: 'MOBILE_QA', estimatedMinutes: 40, keyTopics: ['Appium', 'Detox', 'Device farms', 'Visual regression', 'Flaky test management'], interviewerNotes: 'Probe for: Appium vs Detox vs XCUITest/Espresso trade-offs, BrowserStack/AWS Device Farm for cloud devices, Percy/Applitools for visual testing, flaky test retry vs fix approach.' },
  { slug: 'mobile-qa-performance', title: 'Mobile App Performance and Battery Testing', description: 'Design performance testing for a mobile app covering startup time, memory usage, battery drain, network efficiency, and app size optimization.', difficulty: 'hard', category: 'Mobile QA', interviewCategory: 'MOBILE_QA', estimatedMinutes: 45, keyTopics: ['App startup profiling', 'Memory leak detection', 'Battery profiling', 'Network efficiency', 'App size analysis'], interviewerNotes: 'Probe for: cold vs warm start measurement, LeakCanary/Instruments for memory leaks, Xcode Energy Log/Battery Historian, network call optimization, app thinning/ProGuard.' },
];

const SECURITY_TESTING_QUESTIONS: QuestionData[] = [
  { slug: 'security-test-web-app', title: 'Security Testing a Web Application', description: 'Design a security testing approach for a web application covering OWASP Top 10 vulnerabilities. Define test cases for XSS, SQLi, CSRF, and authentication flaws.', difficulty: 'easy', category: 'Security Testing', interviewCategory: 'SECURITY_TESTING', estimatedMinutes: 30, keyTopics: ['OWASP Top 10', 'XSS', 'SQL injection', 'CSRF', 'Authentication testing'], interviewerNotes: 'Probe for: reflected vs stored vs DOM XSS, parameterized queries vs ORM, CSRF token validation, session fixation, password policy testing, rate limiting on login.' },
  { slug: 'security-test-api-pentest', title: 'API Penetration Testing Methodology', description: 'Design a penetration testing methodology for a REST API. Cover authentication bypass, IDOR, mass assignment, rate limiting, and business logic vulnerabilities.', difficulty: 'medium', category: 'Security Testing', interviewCategory: 'SECURITY_TESTING', estimatedMinutes: 40, keyTopics: ['IDOR', 'Broken auth', 'Mass assignment', 'JWT vulnerabilities', 'Business logic flaws'], interviewerNotes: 'Probe for: BOLA/IDOR testing approach, JWT algorithm confusion attacks, mass assignment via unexpected fields, horizontal vs vertical privilege escalation, business logic bypass.' },
  { slug: 'security-test-devsecops', title: 'Design a DevSecOps Security Testing Pipeline', description: 'Design a security testing pipeline integrated into CI/CD: SAST, DAST, SCA, container scanning, and secrets detection with gate criteria.', difficulty: 'hard', category: 'Security Testing', interviewCategory: 'SECURITY_TESTING', estimatedMinutes: 45, keyTopics: ['SAST', 'DAST', 'SCA', 'Container scanning', 'Security gates'], interviewerNotes: 'Probe for: SAST tool selection (Semgrep/SonarQube), DAST in staging (ZAP/Burp), SCA for dependency vulns (Snyk/Dependabot), container image scanning, false positive management, security gate thresholds.' },
];

const ACCESSIBILITY_TESTING_QUESTIONS: QuestionData[] = [
  { slug: 'a11y-testing-basics', title: 'Accessibility Testing for a Web Application', description: 'Design an accessibility testing strategy for a web app targeting WCAG 2.1 AA compliance. Cover automated scanning, manual testing, and screen reader testing.', difficulty: 'easy', category: 'Accessibility Testing', interviewCategory: 'ACCESSIBILITY_TESTING', estimatedMinutes: 30, keyTopics: ['WCAG 2.1', 'axe-core', 'Screen reader testing', 'Keyboard navigation', 'Color contrast'], interviewerNotes: 'Probe for: WCAG conformance levels (A/AA/AAA), automated tools (axe, Lighthouse), manual keyboard navigation testing, screen reader testing (NVDA/VoiceOver), color contrast ratios.' },
  { slug: 'a11y-testing-automation', title: 'Automate Accessibility Testing in CI/CD', description: 'Integrate accessibility testing into a CI/CD pipeline for a React application. Combine axe-core, Pa11y, and Storybook accessibility checks with gate criteria.', difficulty: 'medium', category: 'Accessibility Testing', interviewCategory: 'ACCESSIBILITY_TESTING', estimatedMinutes: 40, keyTopics: ['axe-core integration', 'Pa11y CI', 'Storybook a11y addon', 'Regression prevention', 'Violation severity levels'], interviewerNotes: 'Probe for: jest-axe for unit tests, cypress-axe for E2E, Pa11y CI for page-level scanning, Storybook a11y addon for component checks, severity-based gate (block on critical, warn on minor).' },
  { slug: 'a11y-testing-complex', title: 'Accessibility Testing for Complex Interactive Components', description: 'Design accessibility testing for complex widgets: data grids, drag-and-drop, modals, and custom dropdowns. Ensure ARIA compliance and assistive technology compatibility.', difficulty: 'hard', category: 'Accessibility Testing', interviewCategory: 'ACCESSIBILITY_TESTING', estimatedMinutes: 45, keyTopics: ['ARIA roles', 'Focus management', 'Live regions', 'Custom widget patterns', 'Assistive technology matrix'], interviewerNotes: 'Probe for: ARIA authoring practices for custom widgets, focus trap in modals, aria-live for dynamic content, data grid keyboard navigation pattern, drag-and-drop accessible alternatives.' },
];

const TEST_MANAGEMENT_QUESTIONS: QuestionData[] = [
  { slug: 'test-mgmt-strategy', title: 'Design a Test Management Strategy', description: 'Design a test management approach for a team of 15 QA engineers across 5 product teams. Cover test case management, metrics, and reporting.', difficulty: 'easy', category: 'Test Management', interviewCategory: 'TEST_MANAGEMENT', estimatedMinutes: 30, keyTopics: ['Test case management', 'Test metrics', 'Reporting', 'Test environments', 'Defect lifecycle'], interviewerNotes: 'Probe for: test case management tool selection, meaningful metrics (not vanity), defect lifecycle and severity/priority, test environment management, release readiness criteria.' },
  { slug: 'test-mgmt-risk-based', title: 'Implement Risk-Based Testing for a Release', description: 'Design a risk-based testing approach for a critical release with limited time. Prioritize testing based on business risk, code change impact, and historical defect data.', difficulty: 'medium', category: 'Test Management', interviewCategory: 'TEST_MANAGEMENT', estimatedMinutes: 40, keyTopics: ['Risk-based testing', 'Impact analysis', 'Test prioritization', 'Coverage optimization', 'Release confidence'], interviewerNotes: 'Probe for: risk matrix (likelihood x impact), change-based prioritization, historical defect clustering, coverage gap analysis, release confidence metrics, when to stop testing.' },
  { slug: 'test-mgmt-transformation', title: 'QA Transformation from Waterfall to Agile', description: 'Lead a QA transformation for a 50-person org moving from waterfall to agile. Address embedded QA, shift-left testing, and quality ownership.', difficulty: 'hard', category: 'Test Management', interviewCategory: 'TEST_MANAGEMENT', estimatedMinutes: 45, keyTopics: ['Shift-left testing', 'Embedded QA', 'Quality coaching', 'Test automation maturity', 'Quality metrics evolution'], interviewerNotes: 'Probe for: embedded QA model vs centralized, shift-left practices (TDD, BDD, code review), quality coaching role, automation maturity model, changing metrics from defect count to quality attributes.' },
];

const DATABASE_TESTING_QUESTIONS: QuestionData[] = [
  { slug: 'db-testing-fundamentals', title: 'Database Testing Strategy', description: 'Design a database testing strategy for a financial application covering data integrity, stored procedures, migrations, and performance.', difficulty: 'easy', category: 'Database Testing', interviewCategory: 'DATABASE_TESTING', estimatedMinutes: 30, keyTopics: ['Data integrity', 'Constraint testing', 'Migration testing', 'Stored procedure testing', 'Test data management'], interviewerNotes: 'Probe for: referential integrity checks, constraint validation (NOT NULL, UNIQUE, CHECK), migration rollback testing, test data generation, data masking for PII.' },
  { slug: 'db-testing-migration', title: 'Test a Complex Database Migration', description: 'Design testing for a migration from PostgreSQL to a sharded MySQL cluster with 500M rows. Cover data validation, zero-downtime, and rollback strategy.', difficulty: 'medium', category: 'Database Testing', interviewCategory: 'DATABASE_TESTING', estimatedMinutes: 40, keyTopics: ['Data validation', 'Zero-downtime migration', 'Dual-write verification', 'Rollback testing', 'Performance comparison'], interviewerNotes: 'Probe for: row-by-row vs checksum validation, dual-write period testing, shadow read comparison, rollback plan testing, performance benchmarking before/after, data type compatibility.' },
  { slug: 'db-testing-performance', title: 'Database Performance Testing and Optimization', description: 'Design performance testing for a database handling 50K queries/sec. Test query plans, index effectiveness, connection pooling, and identify optimization opportunities.', difficulty: 'hard', category: 'Database Testing', interviewCategory: 'DATABASE_TESTING', estimatedMinutes: 45, keyTopics: ['Query plan analysis', 'Index optimization', 'Connection pool testing', 'Lock contention', 'Partitioning validation'], interviewerNotes: 'Probe for: EXPLAIN ANALYZE for query plans, index selectivity analysis, connection pool sizing under load, deadlock detection and testing, partition pruning verification, pgBench/sysbench for benchmarks.' },
];

// Web Development — Missing categories
const FULLSTACK_QUESTIONS: QuestionData[] = [
  { slug: 'fullstack-architecture', title: 'Design a Full-Stack Architecture for a SaaS App', description: 'Design the full-stack architecture for a multi-tenant SaaS application. Cover frontend framework, API layer, database, auth, and deployment.', difficulty: 'easy', category: 'Full-Stack Development', interviewCategory: 'FULLSTACK', estimatedMinutes: 30, keyTopics: ['Frontend/backend split', 'API design', 'Authentication', 'Multi-tenancy', 'Deployment strategy'], interviewerNotes: 'Probe for: monolith vs microservices decision at early stage, tenant isolation strategy, shared vs separate DBs, auth flow (JWT vs sessions), SSR vs SPA trade-offs.' },
  { slug: 'fullstack-realtime-collab', title: 'Build a Real-Time Collaborative Editor', description: 'Design a full-stack real-time collaborative document editor like Google Docs. Handle concurrent editing, conflict resolution, and offline support.', difficulty: 'medium', category: 'Full-Stack Development', interviewCategory: 'FULLSTACK', estimatedMinutes: 40, keyTopics: ['WebSockets', 'OT/CRDT', 'Conflict resolution', 'Offline-first', 'Cursor presence'], interviewerNotes: 'Probe for: OT vs CRDT trade-offs, WebSocket connection management, cursor/presence awareness, offline queue and sync, document versioning and history.' },
  { slug: 'fullstack-migration', title: 'Migrate a Monolith to Modern Full-Stack', description: 'Plan the migration of a jQuery + PHP monolith to React + Node.js/NestJS. Handle gradual migration, data layer changes, and maintaining uptime.', difficulty: 'hard', category: 'Full-Stack Development', interviewCategory: 'FULLSTACK', estimatedMinutes: 45, keyTopics: ['Strangler fig pattern', 'API gateway', 'Database migration', 'Feature flags', 'Incremental rollout'], interviewerNotes: 'Probe for: strangler fig pattern for gradual replacement, micro-frontend for mixed rendering, API gateway for routing old vs new, database abstraction layer, feature flag-driven rollout.' },
];

const PWA_QUESTIONS: QuestionData[] = [
  { slug: 'pwa-basics', title: 'Design a Progressive Web App Architecture', description: 'Convert a traditional web app into a PWA. Implement service worker, app manifest, offline support, and push notifications.', difficulty: 'easy', category: 'Progressive Web Apps', interviewCategory: 'PWA', estimatedMinutes: 30, keyTopics: ['Service worker', 'App manifest', 'Cache API', 'Offline support', 'Installability'], interviewerNotes: 'Probe for: service worker lifecycle (install, activate, fetch), cache strategies (cache-first, network-first), manifest requirements for installability, background sync basics.' },
  { slug: 'pwa-offline-sync', title: 'Offline-First Data Sync for a PWA', description: 'Design an offline-first data synchronization strategy for a field service PWA used by technicians in areas with poor connectivity.', difficulty: 'medium', category: 'Progressive Web Apps', interviewCategory: 'PWA', estimatedMinutes: 40, keyTopics: ['IndexedDB', 'Background sync', 'Conflict resolution', 'Optimistic UI', 'Sync queue'], interviewerNotes: 'Probe for: IndexedDB for structured offline storage, background sync API, conflict resolution strategies (last-write-wins vs merge), optimistic UI updates, sync queue with retry.' },
  { slug: 'pwa-performance', title: 'Optimize PWA Performance for Low-End Devices', description: 'Optimize a PWA for emerging markets: 2G/3G networks, low-end devices with 1GB RAM. Cover bundle optimization, adaptive loading, and smart caching.', difficulty: 'hard', category: 'Progressive Web Apps', interviewCategory: 'PWA', estimatedMinutes: 45, keyTopics: ['Adaptive loading', 'Code splitting', 'Workbox strategies', 'PRPL pattern', 'Resource hints'], interviewerNotes: 'Probe for: PRPL pattern (Push, Render, Pre-cache, Lazy-load), Network Information API for adaptive loading, Workbox for advanced caching, image optimization (WebP/AVIF), runtime performance budgets.' },
];

const CSS_ARCHITECTURE_QUESTIONS: QuestionData[] = [
  { slug: 'css-arch-methodology', title: 'CSS Architecture for a Design System', description: 'Design a CSS architecture for a design system shared across 5 product teams. Compare BEM, CSS Modules, CSS-in-JS, and utility-first approaches.', difficulty: 'easy', category: 'CSS Architecture', interviewCategory: 'CSS_ARCHITECTURE', estimatedMinutes: 30, keyTopics: ['BEM', 'CSS Modules', 'CSS-in-JS', 'Utility-first', 'Design tokens'], interviewerNotes: 'Probe for: naming convention trade-offs, scoping strategies, design token architecture, theming support, bundle size implications, developer experience.' },
  { slug: 'css-arch-theming', title: 'Build a Theming System with CSS Custom Properties', description: 'Design a theming system supporting light/dark modes, brand customization, and high-contrast mode using CSS custom properties and design tokens.', difficulty: 'medium', category: 'CSS Architecture', interviewCategory: 'CSS_ARCHITECTURE', estimatedMinutes: 40, keyTopics: ['CSS custom properties', 'Design tokens', 'Theme switching', 'prefers-color-scheme', 'Token hierarchy'], interviewerNotes: 'Probe for: token hierarchy (primitive → semantic → component), CSS custom property inheritance, prefers-color-scheme media query, runtime theme switching, accessible contrast ratios.' },
  { slug: 'css-arch-performance', title: 'CSS Performance at Scale', description: 'Diagnose and fix CSS performance issues in a large application: 500KB stylesheet, specificity wars, layout thrashing, and render-blocking CSS.', difficulty: 'hard', category: 'CSS Architecture', interviewCategory: 'CSS_ARCHITECTURE', estimatedMinutes: 45, keyTopics: ['Critical CSS', 'CSS code splitting', 'Specificity management', 'Layout thrashing', 'Containment'], interviewerNotes: 'Probe for: critical CSS extraction and inlining, CSS code splitting per route, specificity graph analysis, layout thrashing from DOM reads/writes, CSS containment for isolation, will-change usage.' },
];

const REACT_ECOSYSTEM_QUESTIONS: QuestionData[] = [
  { slug: 'react-state-management', title: 'Choose a State Management Solution for React', description: 'Compare Redux Toolkit, Zustand, Jotai, and React Query for a mid-size SaaS app. Justify choices for server state, client state, and form state.', difficulty: 'easy', category: 'React Ecosystem', interviewCategory: 'REACT_ECOSYSTEM', estimatedMinutes: 30, keyTopics: ['Redux Toolkit', 'Zustand', 'React Query', 'Server state vs client state', 'Form state'], interviewerNotes: 'Probe for: server state (React Query/SWR) vs client state (Zustand/Redux), form state (React Hook Form), when Redux is overkill, cache invalidation strategies with React Query.' },
  { slug: 'react-performance-patterns', title: 'React Performance Optimization Patterns', description: 'A React app re-renders 200 components on every state change. Diagnose and fix using memoization, code splitting, virtualization, and React DevTools Profiler.', difficulty: 'medium', category: 'React Ecosystem', interviewCategory: 'REACT_ECOSYSTEM', estimatedMinutes: 40, keyTopics: ['React.memo', 'useMemo/useCallback', 'Code splitting', 'Virtualization', 'React DevTools Profiler'], interviewerNotes: 'Probe for: React DevTools Profiler for finding re-renders, memo/useMemo/useCallback appropriate usage, virtualization for long lists (react-window), lazy loading with Suspense, state colocation to reduce re-renders.' },
  { slug: 'react-architecture-large', title: 'Architect a Large-Scale React Application', description: 'Design the architecture for a React app with 100+ routes, 50 developers, and micro-frontend requirements. Cover module federation, monorepo, and shared libraries.', difficulty: 'hard', category: 'React Ecosystem', interviewCategory: 'REACT_ECOSYSTEM', estimatedMinutes: 45, keyTopics: ['Module Federation', 'Monorepo', 'Feature-sliced design', 'Shared component library', 'Build optimization'], interviewerNotes: 'Probe for: Module Federation for micro-frontends, Nx/Turborepo monorepo management, feature-sliced design for code organization, shared component library versioning, build caching and incremental builds.' },
];

const REALTIME_WEB_QUESTIONS: QuestionData[] = [
  { slug: 'realtime-websocket-design', title: 'Design a WebSocket-Based Chat System', description: 'Design a real-time chat system using WebSockets. Handle connection management, rooms, message delivery guarantees, and reconnection.', difficulty: 'easy', category: 'Real-Time Web', interviewCategory: 'REALTIME_WEB', estimatedMinutes: 30, keyTopics: ['WebSocket', 'Socket.IO', 'Rooms/channels', 'Reconnection', 'Message ordering'], interviewerNotes: 'Probe for: WebSocket vs Socket.IO, heartbeat/ping-pong for connection health, room-based message routing, reconnection with missed message recovery, message ordering guarantees.' },
  { slug: 'realtime-scaling', title: 'Scale Real-Time Features to 1M Connections', description: 'Scale a real-time notification system from 10K to 1M concurrent WebSocket connections. Handle horizontal scaling, pub/sub, and connection routing.', difficulty: 'medium', category: 'Real-Time Web', interviewCategory: 'REALTIME_WEB', estimatedMinutes: 40, keyTopics: ['Horizontal scaling', 'Redis Pub/Sub', 'Sticky sessions', 'Connection draining', 'Fan-out'], interviewerNotes: 'Probe for: Redis/NATS for cross-server pub/sub, sticky sessions for WebSocket upgrade, graceful connection draining on deploy, fan-out efficiency, presence tracking at scale.' },
  { slug: 'realtime-sync-engine', title: 'Design a Real-Time Sync Engine', description: 'Design a sync engine like Firebase Realtime DB that synchronizes state across clients in real-time with offline support and conflict resolution.', difficulty: 'hard', category: 'Real-Time Web', interviewCategory: 'REALTIME_WEB', estimatedMinutes: 45, keyTopics: ['Operational Transform', 'CRDT', 'Offline sync', 'Presence', 'Subscription management'], interviewerNotes: 'Probe for: CRDT vs OT for conflict-free sync, subscription/query-based sync, offline queue and merge, presence heartbeat, fan-out optimization, security rules for real-time access.' },
];

// Mobile Development — Missing categories
const MOBILE_PERFORMANCE_QUESTIONS: QuestionData[] = [
  { slug: 'mobile-perf-startup', title: 'Optimize Mobile App Startup Time', description: 'A mobile app takes 8 seconds to cold start. Diagnose and optimize the startup flow covering main thread work, lazy initialization, and splash screen strategy.', difficulty: 'easy', category: 'Mobile Performance', interviewCategory: 'MOBILE_PERFORMANCE', estimatedMinutes: 30, keyTopics: ['Cold start optimization', 'Lazy initialization', 'Main thread work', 'Splash screen', 'App profiling'], interviewerNotes: 'Probe for: cold vs warm vs hot start, deferred initialization, main thread vs background work, Instruments/Perfetto for profiling, async module loading, baseline profiles on Android.' },
  { slug: 'mobile-perf-rendering', title: 'Fix UI Jank and Rendering Performance', description: 'A mobile app drops frames during scrolling and animations. Walk through systematic profiling and optimization of the rendering pipeline.', difficulty: 'medium', category: 'Mobile Performance', interviewCategory: 'MOBILE_PERFORMANCE', estimatedMinutes: 40, keyTopics: ['60fps rendering', 'GPU profiling', 'View recycling', 'Off-screen rendering', 'Animation optimization'], interviewerNotes: 'Probe for: 16ms frame budget, RecyclerView/UICollectionView optimization, off-screen rendering avoidance, GPU overdraw, animation on compositor thread, systrace/Instruments for frame analysis.' },
  { slug: 'mobile-perf-memory-battery', title: 'Memory and Battery Optimization Strategy', description: 'Design a comprehensive memory and battery optimization strategy for a media-heavy mobile app. Handle image caching, background tasks, and memory pressure.', difficulty: 'hard', category: 'Mobile Performance', interviewCategory: 'MOBILE_PERFORMANCE', estimatedMinutes: 45, keyTopics: ['Memory management', 'Image caching', 'Battery optimization', 'Background task management', 'Low memory handling'], interviewerNotes: 'Probe for: image downsampling and cache eviction (LRU), didReceiveMemoryWarning/onTrimMemory handling, WorkManager/BGTaskScheduler for battery-friendly background work, wake lock avoidance, memory leak detection tools.' },
];

const AR_VR_QUESTIONS: QuestionData[] = [
  { slug: 'ar-vr-architecture', title: 'Design an AR Shopping Experience', description: 'Design an AR-based shopping app that lets users place furniture in their room. Cover 3D model delivery, surface detection, and rendering pipeline.', difficulty: 'easy', category: 'AR/VR Development', interviewCategory: 'AR_VR', estimatedMinutes: 30, keyTopics: ['ARKit/ARCore', 'Surface detection', '3D model formats', 'Real-time rendering', 'Occlusion'], interviewerNotes: 'Probe for: ARKit vs ARCore capabilities, plane detection for furniture placement, USDZ/glTF model formats, real-time lighting estimation, occlusion for realism.' },
  { slug: 'ar-vr-multiplayer', title: 'Design Multiplayer AR with Shared World', description: 'Design a multiplayer AR experience where multiple users see and interact with the same virtual objects in shared physical space.', difficulty: 'medium', category: 'AR/VR Development', interviewCategory: 'AR_VR', estimatedMinutes: 40, keyTopics: ['Cloud anchors', 'Spatial mapping', 'Real-time sync', 'Coordinate systems', 'Network latency'], interviewerNotes: 'Probe for: ARCore Cloud Anchors/ARKit collaborative sessions, coordinate system alignment between devices, real-time state sync for shared objects, latency compensation for interactions.' },
  { slug: 'ar-vr-performance', title: 'Optimize VR Performance for Mobile Headsets', description: 'Optimize a VR application for mobile headsets (Quest 3) to maintain 90fps. Cover rendering pipeline, LOD, foveated rendering, and thermal management.', difficulty: 'hard', category: 'AR/VR Development', interviewCategory: 'AR_VR', estimatedMinutes: 45, keyTopics: ['Foveated rendering', 'LOD system', 'Draw call batching', 'Fixed foveated rendering', 'Thermal throttling'], interviewerNotes: 'Probe for: 11ms frame budget for 90fps, fixed foveated rendering for mobile, LOD based on distance, draw call batching, single-pass stereo rendering, thermal throttling prevention, reprojection as safety net.' },
];

const KOTLIN_MULTIPLATFORM_QUESTIONS: QuestionData[] = [
  { slug: 'kmp-shared-logic', title: 'Design Shared Business Logic with KMP', description: 'Design a shared business logic layer using Kotlin Multiplatform for iOS and Android. Cover networking, serialization, and platform-specific implementations.', difficulty: 'easy', category: 'Kotlin Multiplatform', interviewCategory: 'KOTLIN_MULTIPLATFORM', estimatedMinutes: 30, keyTopics: ['KMP architecture', 'expect/actual', 'Ktor', 'Kotlinx.serialization', 'Shared modules'], interviewerNotes: 'Probe for: what to share (networking, business logic, models) vs platform-specific (UI, sensors), expect/actual mechanism, Ktor for HTTP, kotlinx.serialization for JSON, Gradle module structure.' },
  { slug: 'kmp-migration', title: 'Migrate Native Apps to Kotlin Multiplatform', description: 'Plan a gradual migration of separate iOS (Swift) and Android (Kotlin) apps to share code via KMP. Handle interop, testing, and team adoption.', difficulty: 'medium', category: 'Kotlin Multiplatform', interviewCategory: 'KOTLIN_MULTIPLATFORM', estimatedMinutes: 40, keyTopics: ['Gradual adoption', 'Swift/Kotlin interop', 'Shared testing', 'Dependency injection', 'Build system integration'], interviewerNotes: 'Probe for: starting with shared models/DTOs, Kotlin-Swift interop via framework, Koin for cross-platform DI, shared unit tests, XCFramework distribution, build system setup (CocoaPods/SPM).' },
  { slug: 'kmp-compose-multiplatform', title: 'Compose Multiplatform Architecture for Desktop and Mobile', description: 'Design an application using Compose Multiplatform targeting Android, iOS, and Desktop. Handle platform differences, navigation, and native integrations.', difficulty: 'hard', category: 'Kotlin Multiplatform', interviewCategory: 'KOTLIN_MULTIPLATFORM', estimatedMinutes: 45, keyTopics: ['Compose Multiplatform', 'Platform abstraction', 'Navigation', 'Native integration', 'State management'], interviewerNotes: 'Probe for: Compose Multiplatform current limitations on iOS, expect/actual for platform UI, Voyager/Decompose for navigation, platform-specific features via interfaces, shared ViewModel pattern.' },
];

// Architecture — Missing categories
const CLOUD_ARCHITECTURE_QUESTIONS: QuestionData[] = [
  { slug: 'cloud-arch-multi-region', title: 'Design a Multi-Region Cloud Architecture', description: 'Design a multi-region active-active architecture for a global SaaS platform. Handle data replication, traffic routing, and regional failover.', difficulty: 'easy', category: 'Cloud Architecture', interviewCategory: 'CLOUD_ARCHITECTURE', estimatedMinutes: 30, keyTopics: ['Multi-region', 'Active-active', 'DNS routing', 'Data replication', 'Failover'], interviewerNotes: 'Probe for: active-active vs active-passive, Route53/CloudFront for traffic routing, cross-region database replication, eventual consistency implications, RTO/RPO targets.' },
  { slug: 'cloud-arch-cost-optimization', title: 'Cloud Cost Optimization Strategy', description: 'Reduce a $500K/month AWS bill by 40%. Analyze compute, storage, data transfer, and database costs with right-sizing, reserved instances, and architecture changes.', difficulty: 'medium', category: 'Cloud Architecture', interviewCategory: 'CLOUD_ARCHITECTURE', estimatedMinutes: 40, keyTopics: ['Right-sizing', 'Reserved instances', 'Spot instances', 'Data transfer costs', 'FinOps'], interviewerNotes: 'Probe for: AWS Cost Explorer analysis, right-sizing underutilized instances, savings plans vs reserved instances, spot for stateless workloads, data transfer architecture (VPC endpoints, CloudFront), S3 tiering.' },
  { slug: 'cloud-arch-disaster-recovery', title: 'Design a Disaster Recovery Architecture', description: 'Design DR architecture for a critical healthcare platform with RPO < 1 min and RTO < 15 min. Cover backup, replication, failover automation, and testing.', difficulty: 'hard', category: 'Cloud Architecture', interviewCategory: 'CLOUD_ARCHITECTURE', estimatedMinutes: 45, keyTopics: ['RPO/RTO', 'Pilot light vs warm standby', 'Cross-region replication', 'Failover automation', 'DR testing'], interviewerNotes: 'Probe for: DR tiers (backup/pilot-light/warm-standby/multi-site), Aurora Global Database for near-zero RPO, automated failover via Route53 health checks, chaos engineering for DR testing, cost vs recovery trade-off.' },
];

const DATABASE_DESIGN_QUESTIONS: QuestionData[] = [
  { slug: 'db-design-schema', title: 'Design a Database Schema for a Social Network', description: 'Design a relational database schema for a social network supporting users, posts, comments, likes, follows, and notifications. Optimize for common queries.', difficulty: 'easy', category: 'Database Design', interviewCategory: 'DATABASE_DESIGN', estimatedMinutes: 30, keyTopics: ['Normalization', 'Indexing', 'Foreign keys', 'Many-to-many relationships', 'Query optimization'], interviewerNotes: 'Probe for: normalization level decision, junction tables for follows/likes, composite indexes for feed queries, denormalization for read performance, soft deletes.' },
  { slug: 'db-design-polyglot', title: 'Polyglot Persistence for an E-Commerce Platform', description: 'Design a polyglot persistence strategy for an e-commerce platform. Choose the right database for each domain: catalog, orders, search, sessions, and analytics.', difficulty: 'medium', category: 'Database Design', interviewCategory: 'DATABASE_DESIGN', estimatedMinutes: 40, keyTopics: ['Polyglot persistence', 'SQL vs NoSQL', 'Search engines', 'Graph databases', 'Data consistency'], interviewerNotes: 'Probe for: PostgreSQL for orders (ACID), Elasticsearch for search, Redis for sessions/cache, MongoDB for catalog flexibility, data sync between stores, eventual consistency handling.' },
  { slug: 'db-design-sharding', title: 'Design a Sharding Strategy for a High-Scale Database', description: 'Design a sharding strategy for a database handling 100K writes/sec. Cover shard key selection, rebalancing, cross-shard queries, and operational challenges.', difficulty: 'hard', category: 'Database Design', interviewCategory: 'DATABASE_DESIGN', estimatedMinutes: 45, keyTopics: ['Shard key selection', 'Consistent hashing', 'Cross-shard queries', 'Rebalancing', 'Hot spots'], interviewerNotes: 'Probe for: shard key cardinality and distribution, consistent hashing for minimal reshuffling, scatter-gather for cross-shard queries, automatic vs manual rebalancing, handling hot partitions.' },
];

const SERVERLESS_QUESTIONS: QuestionData[] = [
  { slug: 'serverless-architecture', title: 'Design a Serverless API Backend', description: 'Design a serverless API backend using AWS Lambda, API Gateway, and DynamoDB for a mobile app. Cover cold starts, connection management, and monitoring.', difficulty: 'easy', category: 'Serverless', interviewCategory: 'SERVERLESS', estimatedMinutes: 30, keyTopics: ['Lambda', 'API Gateway', 'DynamoDB', 'Cold starts', 'IAM permissions'], interviewerNotes: 'Probe for: function granularity (one per endpoint vs monolith lambda), cold start mitigation (provisioned concurrency, keep-warm), DynamoDB single-table design basics, least-privilege IAM.' },
  { slug: 'serverless-event-processing', title: 'Serverless Event Processing Pipeline', description: 'Design a serverless event processing pipeline that ingests 10K events/sec, processes them through multiple stages, and stores results with exactly-once semantics.', difficulty: 'medium', category: 'Serverless', interviewCategory: 'SERVERLESS', estimatedMinutes: 40, keyTopics: ['EventBridge', 'SQS/SNS', 'Step Functions', 'Dead letter queues', 'Idempotency'], interviewerNotes: 'Probe for: EventBridge for routing, SQS for buffering, Step Functions for orchestration, DLQ for failed events, idempotency key for exactly-once, batch processing window.' },
  { slug: 'serverless-at-scale', title: 'Serverless Architecture at Scale: Challenges and Solutions', description: 'Architect a serverless system handling 1M requests/min. Address cold starts, concurrency limits, distributed tracing, and cost control at scale.', difficulty: 'hard', category: 'Serverless', interviewCategory: 'SERVERLESS', estimatedMinutes: 45, keyTopics: ['Concurrency limits', 'Provisioned concurrency', 'Distributed tracing', 'Cost optimization', 'Vendor lock-in'], interviewerNotes: 'Probe for: Lambda concurrency limits and throttling, provisioned concurrency cost vs cold start trade-off, X-Ray for distributed tracing, cost modeling at scale, multi-cloud portability considerations.' },
];

const SERVICE_MESH_QUESTIONS: QuestionData[] = [
  { slug: 'service-mesh-basics', title: 'Service Mesh Fundamentals and Use Cases', description: 'Explain service mesh concepts and when to adopt one. Compare Istio, Linkerd, and Consul Connect for a microservices platform with 20 services.', difficulty: 'easy', category: 'Service Mesh', interviewCategory: 'SERVICE_MESH', estimatedMinutes: 30, keyTopics: ['Sidecar proxy', 'mTLS', 'Traffic management', 'Observability', 'Istio vs Linkerd'], interviewerNotes: 'Probe for: sidecar proxy pattern, automatic mTLS between services, traffic splitting for canary, built-in observability (metrics, traces), Istio complexity vs Linkerd simplicity.' },
  { slug: 'service-mesh-traffic', title: 'Advanced Traffic Management with Service Mesh', description: 'Design traffic management policies for a service mesh: canary deployments, circuit breaking, retry budgets, and header-based routing for A/B tests.', difficulty: 'medium', category: 'Service Mesh', interviewCategory: 'SERVICE_MESH', estimatedMinutes: 40, keyTopics: ['Canary deployment', 'Circuit breaker', 'Retry budget', 'Header-based routing', 'Rate limiting'], interviewerNotes: 'Probe for: weighted traffic splitting for canary, circuit breaker configuration (consecutive errors, ejection time), retry budget to prevent retry storms, header routing for A/B, locality-aware load balancing.' },
  { slug: 'service-mesh-security', title: 'Zero-Trust Security with Service Mesh', description: 'Implement a zero-trust security model using service mesh for a financial platform. Cover mTLS, authorization policies, and audit logging.', difficulty: 'hard', category: 'Service Mesh', interviewCategory: 'SERVICE_MESH', estimatedMinutes: 45, keyTopics: ['Zero trust', 'mTLS rotation', 'Authorization policies', 'SPIFFE/SPIRE', 'Audit logging'], interviewerNotes: 'Probe for: SPIFFE identity framework, automatic certificate rotation, fine-grained authorization policies (path/method/header), deny-by-default network policies, audit trail for compliance, egress control.' },
];

// Data & AI — Missing categories
const COMPUTER_VISION_QUESTIONS: QuestionData[] = [
  { slug: 'cv-image-classification', title: 'Design an Image Classification Pipeline', description: 'Design an image classification system for a product catalog that categorizes uploaded images into 100+ categories with high accuracy.', difficulty: 'easy', category: 'Computer Vision', interviewCategory: 'COMPUTER_VISION', estimatedMinutes: 30, keyTopics: ['CNN', 'Transfer learning', 'Data augmentation', 'Model serving', 'Preprocessing'], interviewerNotes: 'Probe for: transfer learning from pretrained models (ResNet/EfficientNet), data augmentation strategies, preprocessing pipeline, model serving (TensorFlow Serving/TorchServe), confidence thresholds.' },
  { slug: 'cv-object-detection', title: 'Real-Time Object Detection System', description: 'Design a real-time object detection system for a warehouse that identifies and tracks packages on conveyor belts at 30fps from multiple camera feeds.', difficulty: 'medium', category: 'Computer Vision', interviewCategory: 'COMPUTER_VISION', estimatedMinutes: 40, keyTopics: ['YOLO', 'Object tracking', 'Edge inference', 'Multi-camera', 'Labeling pipeline'], interviewerNotes: 'Probe for: YOLO vs Faster R-CNN speed/accuracy trade-off, edge inference (TensorRT/ONNX), multi-camera feed synchronization, object tracking across frames (DeepSORT), annotation pipeline for training data.' },
  { slug: 'cv-visual-search', title: 'Design a Visual Search Engine', description: 'Design a visual search engine for an e-commerce site. Users upload a photo and find visually similar products from a catalog of 10M items.', difficulty: 'hard', category: 'Computer Vision', interviewCategory: 'COMPUTER_VISION', estimatedMinutes: 45, keyTopics: ['Feature extraction', 'Vector similarity search', 'ANN index', 'Fine-tuning', 'Contrastive learning'], interviewerNotes: 'Probe for: feature extraction via CNN backbone, ANN search (FAISS/Milvus) for vector similarity, contrastive learning for better embeddings, query preprocessing, relevance feedback loop, index update strategy.' },
];

const BIG_DATA_QUESTIONS: QuestionData[] = [
  { slug: 'big-data-pipeline', title: 'Design a Big Data Processing Pipeline', description: 'Design a data pipeline that ingests 1TB/day of clickstream data, processes it for analytics, and serves dashboards with sub-second query latency.', difficulty: 'easy', category: 'Big Data', interviewCategory: 'BIG_DATA', estimatedMinutes: 30, keyTopics: ['Batch vs streaming', 'Data lake', 'ETL/ELT', 'Partitioning', 'Query engine'], interviewerNotes: 'Probe for: batch (Spark) vs streaming (Flink/Kafka Streams), data lake on S3 with partitioned Parquet, ELT for flexibility, columnar formats for analytics, query engine (Presto/Trino/Athena).' },
  { slug: 'big-data-lakehouse', title: 'Design a Data Lakehouse Architecture', description: 'Design a lakehouse architecture combining data lake flexibility with data warehouse reliability. Support ACID transactions, time travel, and schema evolution.', difficulty: 'medium', category: 'Big Data', interviewCategory: 'BIG_DATA', estimatedMinutes: 40, keyTopics: ['Delta Lake', 'Apache Iceberg', 'ACID on data lake', 'Schema evolution', 'Time travel'], interviewerNotes: 'Probe for: Delta Lake vs Iceberg vs Hudi, ACID via write-ahead log, schema evolution (additive vs breaking), time travel for reproducibility, compaction for read performance, catalog management.' },
  { slug: 'big-data-realtime-analytics', title: 'Real-Time Analytics on Streaming Data', description: 'Design a real-time analytics system for fraud detection processing 100K transactions/sec with sub-second alerting and historical analysis.', difficulty: 'hard', category: 'Big Data', interviewCategory: 'BIG_DATA', estimatedMinutes: 45, keyTopics: ['Stream processing', 'Lambda/Kappa architecture', 'Windowing', 'State management', 'Exactly-once semantics'], interviewerNotes: 'Probe for: Kappa architecture for unified stream processing, windowing strategies (tumbling, sliding, session), stateful processing with checkpointing, exactly-once via Flink, speed layer vs batch layer trade-offs.' },
];

const DEEP_LEARNING_QUESTIONS: QuestionData[] = [
  { slug: 'dl-model-training', title: 'Design a Deep Learning Training Pipeline', description: 'Design a training pipeline for a large image classification model. Cover data loading, distributed training, hyperparameter tuning, and experiment tracking.', difficulty: 'easy', category: 'Deep Learning', interviewCategory: 'DEEP_LEARNING', estimatedMinutes: 30, keyTopics: ['Data pipeline', 'GPU utilization', 'Hyperparameter tuning', 'Experiment tracking', 'Model checkpointing'], interviewerNotes: 'Probe for: efficient data loading (prefetch, parallel), GPU memory optimization (mixed precision, gradient accumulation), Optuna/Ray Tune for HPO, MLflow/W&B for tracking, checkpoint strategy.' },
  { slug: 'dl-model-optimization', title: 'Optimize a Deep Learning Model for Production', description: 'Optimize a transformer model from 2 seconds to under 100ms inference. Apply quantization, distillation, pruning, and hardware-specific optimizations.', difficulty: 'medium', category: 'Deep Learning', interviewCategory: 'DEEP_LEARNING', estimatedMinutes: 40, keyTopics: ['Quantization', 'Knowledge distillation', 'Pruning', 'ONNX', 'TensorRT'], interviewerNotes: 'Probe for: INT8 quantization (PTQ vs QAT), knowledge distillation from large to small model, structured pruning, ONNX for portability, TensorRT for GPU optimization, accuracy vs latency trade-off measurement.' },
  { slug: 'dl-distributed-training', title: 'Design Distributed Training for a Foundation Model', description: 'Design distributed training infrastructure for a 7B parameter language model across a GPU cluster. Cover data parallelism, model parallelism, and fault tolerance.', difficulty: 'hard', category: 'Deep Learning', interviewCategory: 'DEEP_LEARNING', estimatedMinutes: 45, keyTopics: ['Data parallelism', 'Model parallelism', 'Pipeline parallelism', 'DeepSpeed/FSDP', 'Gradient communication'], interviewerNotes: 'Probe for: DDP for data parallelism, FSDP/DeepSpeed ZeRO for memory efficiency, pipeline parallelism for model splitting, gradient communication (all-reduce), fault tolerance and checkpointing, mixed precision training.' },
];

const DATA_SCIENCE_QUESTIONS: QuestionData[] = [
  { slug: 'ds-ab-testing', title: 'Design an A/B Testing Framework', description: 'Design an A/B testing framework for a product team. Cover experiment design, statistical significance, sample size calculation, and guardrail metrics.', difficulty: 'easy', category: 'Data Science', interviewCategory: 'DATA_SCIENCE', estimatedMinutes: 30, keyTopics: ['Hypothesis testing', 'Sample size', 'Statistical significance', 'Guardrail metrics', 'Randomization'], interviewerNotes: 'Probe for: null vs alternative hypothesis, p-value and significance level, minimum detectable effect, sample size calculation, guardrail metrics to prevent harm, randomization unit (user vs session).' },
  { slug: 'ds-feature-engineering', title: 'Feature Engineering for a Churn Prediction Model', description: 'Design feature engineering for a customer churn prediction model. Create features from transactional data, behavioral signals, and temporal patterns.', difficulty: 'medium', category: 'Data Science', interviewCategory: 'DATA_SCIENCE', estimatedMinutes: 40, keyTopics: ['Feature engineering', 'Temporal features', 'Feature selection', 'Feature stores', 'Data leakage'], interviewerNotes: 'Probe for: recency/frequency/monetary features, rolling window aggregations, interaction features, feature importance methods, avoiding data leakage from future data, feature store for consistency.' },
  { slug: 'ds-ml-system', title: 'End-to-End ML System for Recommendations', description: 'Design an end-to-end ML system for product recommendations. Cover data pipeline, model training, online serving, A/B testing, and monitoring.', difficulty: 'hard', category: 'Data Science', interviewCategory: 'DATA_SCIENCE', estimatedMinutes: 45, keyTopics: ['ML pipeline', 'Feature store', 'Model serving', 'Online/offline evaluation', 'Model monitoring'], interviewerNotes: 'Probe for: offline evaluation (precision@k, NDCG) vs online (CTR, revenue), two-tower model for retrieval, feature store for training/serving consistency, model monitoring for drift, cold start problem handling.' },
];

const DATA_VISUALIZATION_QUESTIONS: QuestionData[] = [
  { slug: 'dataviz-dashboard-design', title: 'Design an Analytics Dashboard', description: 'Design an analytics dashboard for a SaaS product showing KPIs, trends, and user behavior. Choose appropriate chart types and interaction patterns.', difficulty: 'easy', category: 'Data Visualization', interviewCategory: 'DATA_VISUALIZATION', estimatedMinutes: 30, keyTopics: ['Chart selection', 'KPI design', 'Dashboard layout', 'Interaction patterns', 'Data hierarchy'], interviewerNotes: 'Probe for: chart type selection based on data type (comparison, trend, distribution, composition), information hierarchy, progressive disclosure, responsive design, color accessibility.' },
  { slug: 'dataviz-realtime', title: 'Real-Time Data Visualization at Scale', description: 'Design a real-time monitoring dashboard displaying 50 metrics updating every second for a DevOps team. Handle WebSocket data, D3.js rendering, and performance.', difficulty: 'medium', category: 'Data Visualization', interviewCategory: 'DATA_VISUALIZATION', estimatedMinutes: 40, keyTopics: ['Real-time rendering', 'Canvas vs SVG', 'Data aggregation', 'Time-series visualization', 'Performance optimization'], interviewerNotes: 'Probe for: Canvas for high-frequency updates vs SVG for interactivity, data downsampling (LTTB algorithm), WebSocket for streaming, requestAnimationFrame for smooth updates, time window management.' },
  { slug: 'dataviz-large-datasets', title: 'Visualize Large Datasets in the Browser', description: 'Design visualization for a dataset with 10M data points in the browser. Cover aggregation strategies, progressive rendering, and interaction at scale.', difficulty: 'hard', category: 'Data Visualization', interviewCategory: 'DATA_VISUALIZATION', estimatedMinutes: 45, keyTopics: ['Data aggregation', 'WebGL rendering', 'Progressive loading', 'Level of detail', 'Server-side rendering'], interviewerNotes: 'Probe for: server-side aggregation at zoom levels, WebGL for millions of points (deck.gl/regl), quadtree/R-tree for spatial queries, progressive loading with placeholder, tiling strategy for geospatial data.' },
];

const RECOMMENDER_SYSTEMS_QUESTIONS: QuestionData[] = [
  { slug: 'recsys-basics', title: 'Design a Recommendation Engine', description: 'Design a product recommendation engine for an e-commerce site. Compare collaborative filtering, content-based, and hybrid approaches.', difficulty: 'easy', category: 'Recommender Systems', interviewCategory: 'RECOMMENDER_SYSTEMS', estimatedMinutes: 30, keyTopics: ['Collaborative filtering', 'Content-based filtering', 'Hybrid approach', 'Cold start', 'Evaluation metrics'], interviewerNotes: 'Probe for: user-based vs item-based CF, content features for content-based, cold start solutions (popularity, content-based fallback), precision@k, MAP, and diversity metrics.' },
  { slug: 'recsys-two-stage', title: 'Design a Two-Stage Recommendation System', description: 'Design a two-stage recommendation system (retrieval + ranking) for a video streaming platform serving 100M users with 500K content items.', difficulty: 'medium', category: 'Recommender Systems', interviewCategory: 'RECOMMENDER_SYSTEMS', estimatedMinutes: 40, keyTopics: ['Candidate retrieval', 'Ranking model', 'Two-tower model', 'Feature engineering', 'Real-time personalization'], interviewerNotes: 'Probe for: approximate nearest neighbor for retrieval, two-tower embedding model, ranking model features (user, item, context), real-time feature computation, explore/exploit trade-off.' },
  { slug: 'recsys-advanced', title: 'Handle Bias and Fairness in Recommendations', description: 'Design a recommendation system that addresses popularity bias, filter bubbles, and fairness across demographic groups while maintaining engagement.', difficulty: 'hard', category: 'Recommender Systems', interviewCategory: 'RECOMMENDER_SYSTEMS', estimatedMinutes: 45, keyTopics: ['Popularity bias', 'Filter bubbles', 'Fairness metrics', 'Exploration strategies', 'Multi-objective optimization'], interviewerNotes: 'Probe for: IPS (inverse propensity scoring) for popularity bias, diversity injection, fairness metrics per group, multi-objective optimization (relevance + diversity + fairness), contextual bandits for exploration.' },
];

// Infrastructure — Missing categories
const CLOUD_PLATFORMS_QUESTIONS: QuestionData[] = [
  { slug: 'cloud-platform-selection', title: 'Cloud Platform Selection for a Startup', description: 'Compare AWS, GCP, and Azure for a startup building an AI-powered SaaS. Evaluate compute, AI/ML services, pricing, and ecosystem fit.', difficulty: 'easy', category: 'Cloud Platforms', interviewCategory: 'CLOUD_PLATFORMS', estimatedMinutes: 30, keyTopics: ['AWS vs GCP vs Azure', 'Managed services', 'Pricing models', 'Free tier', 'Vendor lock-in'], interviewerNotes: 'Probe for: service comparison (Lambda vs Cloud Functions, RDS vs Cloud SQL), pricing gotchas (data transfer, NAT gateway), startup credits programs, managed vs self-hosted, vendor lock-in mitigation.' },
  { slug: 'cloud-platform-migration', title: 'Cloud Migration Strategy', description: 'Plan the migration of an on-premise infrastructure to the cloud. Assess workloads, choose migration strategies (6Rs), and plan execution phases.', difficulty: 'medium', category: 'Cloud Platforms', interviewCategory: 'CLOUD_PLATFORMS', estimatedMinutes: 40, keyTopics: ['6Rs of migration', 'Assessment', 'Landing zone', 'Migration waves', 'Hybrid connectivity'], interviewerNotes: 'Probe for: 6Rs (rehost, replatform, refactor, repurchase, retain, retire), workload assessment criteria, landing zone setup, VPN/Direct Connect for hybrid, migration wave planning, cutover strategy.' },
  { slug: 'cloud-platform-multicloud', title: 'Multi-Cloud Architecture and Governance', description: 'Design a multi-cloud strategy running workloads across AWS and GCP. Handle networking, identity federation, cost management, and operational consistency.', difficulty: 'hard', category: 'Cloud Platforms', interviewCategory: 'CLOUD_PLATFORMS', estimatedMinutes: 45, keyTopics: ['Multi-cloud networking', 'Identity federation', 'Terraform', 'Cost management', 'Operational consistency'], interviewerNotes: 'Probe for: cross-cloud networking (VPN/interconnect), identity federation (OIDC), Terraform for multi-cloud IaC, centralized logging/monitoring, cost allocation and showback, why multi-cloud (compliance vs complexity).' },
];

const NETWORKING_QUESTIONS: QuestionData[] = [
  { slug: 'networking-vpc-design', title: 'Design a VPC Network Architecture', description: 'Design a VPC network architecture for a multi-tier application. Cover subnets, security groups, NAT, VPN, and network segmentation.', difficulty: 'easy', category: 'Networking', interviewCategory: 'NETWORKING', estimatedMinutes: 30, keyTopics: ['VPC design', 'Subnets', 'Security groups', 'NAT gateway', 'Network ACLs'], interviewerNotes: 'Probe for: public/private subnet separation, security groups vs NACLs, NAT gateway for outbound, bastion host vs SSM, CIDR planning for future growth, multi-AZ deployment.' },
  { slug: 'networking-load-balancing', title: 'Design a Global Load Balancing Strategy', description: 'Design a global load balancing architecture for a multi-region application. Cover DNS-based routing, application load balancing, and health checking.', difficulty: 'medium', category: 'Networking', interviewCategory: 'NETWORKING', estimatedMinutes: 40, keyTopics: ['Global load balancing', 'DNS routing', 'ALB/NLB', 'Health checks', 'SSL termination'], interviewerNotes: 'Probe for: Route53 routing policies (latency, geolocation, weighted), ALB vs NLB use cases, health check cascading, SSL termination at edge, cross-region failover, connection draining.' },
  { slug: 'networking-zero-trust', title: 'Implement a Zero-Trust Network Architecture', description: 'Design a zero-trust network architecture for an enterprise. Replace VPN with identity-aware proxy, micro-segmentation, and continuous verification.', difficulty: 'hard', category: 'Networking', interviewCategory: 'NETWORKING', estimatedMinutes: 45, keyTopics: ['Zero trust', 'Identity-aware proxy', 'Micro-segmentation', 'BeyondCorp', 'Continuous verification'], interviewerNotes: 'Probe for: BeyondCorp model, identity-aware proxy (IAP) replacing VPN, micro-segmentation with service mesh, device trust signals, continuous authentication, east-west traffic inspection.' },
];

const LINUX_QUESTIONS: QuestionData[] = [
  { slug: 'linux-server-hardening', title: 'Linux Server Security Hardening', description: 'Design a security hardening checklist for a Linux production server. Cover SSH, firewall, user management, file permissions, and audit logging.', difficulty: 'easy', category: 'Linux', interviewCategory: 'LINUX', estimatedMinutes: 30, keyTopics: ['SSH hardening', 'Firewall (iptables/nftables)', 'User management', 'File permissions', 'Audit logging'], interviewerNotes: 'Probe for: SSH key-only auth, disable root login, firewall default deny, principle of least privilege, SELinux/AppArmor, auditd for compliance, automatic security updates.' },
  { slug: 'linux-performance-tuning', title: 'Linux Performance Tuning for a Database Server', description: 'Tune a Linux server running PostgreSQL for maximum performance. Optimize kernel parameters, I/O scheduler, memory management, and monitoring.', difficulty: 'medium', category: 'Linux', interviewCategory: 'LINUX', estimatedMinutes: 40, keyTopics: ['Kernel tuning', 'I/O scheduler', 'Memory management', 'Huge pages', 'Monitoring'], interviewerNotes: 'Probe for: vm.swappiness, transparent huge pages (disable for DB), I/O scheduler (mq-deadline for SSD), shared_buffers/effective_cache_size, ulimits (nofile, nproc), iostat/vmstat for monitoring.' },
  { slug: 'linux-container-internals', title: 'Linux Container Internals: Namespaces and cgroups', description: 'Explain how Linux containers work at the kernel level. Cover namespaces, cgroups, overlay filesystems, and how Docker/containerd uses these primitives.', difficulty: 'hard', category: 'Linux', interviewCategory: 'LINUX', estimatedMinutes: 45, keyTopics: ['Namespaces', 'cgroups v2', 'Overlay filesystem', 'seccomp', 'Capabilities'], interviewerNotes: 'Probe for: 7 namespace types (pid, net, mnt, uts, ipc, user, cgroup), cgroups v2 resource limits, overlay2 storage driver layers, seccomp profiles for syscall filtering, dropped capabilities for security.' },
];

// Agile — Missing category
const LEAN_QUESTIONS: QuestionData[] = [
  { slug: 'lean-value-stream', title: 'Value Stream Mapping for Software Delivery', description: 'Conduct a value stream mapping exercise for a software delivery pipeline. Identify waste, measure lead time, and propose improvements.', difficulty: 'easy', category: 'Lean', interviewCategory: 'LEAN', estimatedMinutes: 30, keyTopics: ['Value stream mapping', 'Lead time', 'Cycle time', 'Waste identification', 'Process efficiency'], interviewerNotes: 'Probe for: distinguishing value-add vs non-value-add activities, wait time between stages, 8 wastes in software (handoffs, defects, overprocessing), calculating process efficiency ratio.' },
  { slug: 'lean-kanban-metrics', title: 'Lean Metrics and Flow Optimization', description: 'Design a metrics framework using lean principles to optimize software delivery flow. Cover throughput, WIP limits, cycle time, and flow efficiency.', difficulty: 'medium', category: 'Lean', interviewCategory: 'LEAN', estimatedMinutes: 40, keyTopics: ['Flow metrics', 'WIP limits', 'Little\'s law', 'Cumulative flow diagram', 'Bottleneck analysis'], interviewerNotes: 'Probe for: Little\'s law (lead time = WIP / throughput), CFD for visualizing flow, WIP limits to reduce multitasking, bottleneck identification and theory of constraints, right-sizing work items.' },
  { slug: 'lean-startup-engineering', title: 'Apply Lean Startup Principles to Engineering', description: 'Apply lean startup methodology to a new product. Design build-measure-learn cycles, MVP definition, pivoting criteria, and hypothesis-driven development.', difficulty: 'hard', category: 'Lean', interviewCategory: 'LEAN', estimatedMinutes: 45, keyTopics: ['Build-measure-learn', 'MVP', 'Validated learning', 'Pivot criteria', 'Innovation accounting'], interviewerNotes: 'Probe for: minimal viable experiment vs MVP, actionable metrics vs vanity metrics, pivot vs persevere decision framework, innovation accounting for progress measurement, cohort analysis for learning.' },
];

// ─── Main Seeding Function ──────────────────────────────────────────

async function main() {
  console.log('🌱 Seeding interview questions...');

  const DEVOPS_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-ci-cd-pipeline',
      title: 'Design a CI/CD Pipeline',
      description: 'Design a robust CI/CD pipeline for a microservices application with multiple teams. The pipeline should support automated testing, security scanning, and zero-downtime deployments.',
      difficulty: 'easy',
      category: 'DevOps',
      interviewCategory: 'DEVOPS',
      estimatedMinutes: 30,
      keyTopics: ['CI/CD', 'GitHub Actions', 'Testing', 'Security scanning', 'Deployment strategies'],
      interviewerNotes: 'Probe for: branch strategy, testing pyramid, artifact management, environment promotion, rollback strategy, parallel execution.',
    },
    {
      slug: 'kubernetes-deployment-strategy',
      title: 'Design a Kubernetes Deployment Strategy',
      description: 'Your team is migrating a stateful monolith to Kubernetes. Design the deployment strategy, including how to handle persistent storage, rolling updates, and traffic shifting.',
      difficulty: 'medium',
      category: 'DevOps',
      interviewCategory: 'DEVOPS',
      estimatedMinutes: 40,
      keyTopics: ['Kubernetes', 'StatefulSets', 'Rolling updates', 'Persistent volumes', 'Ingress'],
      interviewerNotes: 'Probe for: StatefulSets vs Deployments, PVC management, HPA configuration, resource limits, pod disruption budgets, readiness/liveness probes.',
    },
    {
      slug: 'observability-platform',
      title: 'Design an Observability Platform',
      description: 'Design a centralized observability platform for 50+ microservices. It must handle metrics, logs, and traces at scale with SLO-based alerting and minimal operational overhead.',
      difficulty: 'hard',
      category: 'DevOps',
      interviewCategory: 'DEVOPS',
      estimatedMinutes: 50,
      keyTopics: ['OpenTelemetry', 'Prometheus', 'Grafana', 'Jaeger', 'SLO alerting', 'Cost control'],
      interviewerNotes: 'Probe for: OpenTelemetry instrumentation, sampling strategy, storage retention, alert routing, SLO burn rate alerting, cost optimization with tiered storage.',
    },
    {
      slug: 'platform-engineering-idp',
      title: 'Design an Internal Developer Platform',
      description: 'Design an Internal Developer Platform that allows 500 engineers to self-serve infrastructure provisioning, deployments, and observability without needing DevOps team involvement.',
      difficulty: 'hard',
      category: 'DevOps',
      interviewCategory: 'DEVOPS',
      estimatedMinutes: 55,
      keyTopics: ['Platform engineering', 'Backstage', 'Golden paths', 'Self-service', 'DORA metrics'],
      interviewerNotes: 'Probe for: golden paths definition, developer portal features, template management, guardrails vs flexibility, team topology, adoption metrics.',
    },
  ];

  const FRONTEND_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-infinite-scroll-feed',
      title: 'Design a High-Performance Social Feed',
      description: 'Design the frontend architecture for a social media feed with infinite scroll, real-time updates, and smooth 60fps performance on mobile devices.',
      difficulty: 'easy',
      category: 'Frontend',
      interviewCategory: 'FRONTEND',
      estimatedMinutes: 30,
      keyTopics: ['Virtualization', 'Infinite scroll', 'WebSockets', 'Performance', 'React'],
      interviewerNotes: 'Probe for: list virtualization (react-virtual), intersection observer, WebSocket or SSE for updates, optimistic updates, skeleton loading, image lazy loading.',
    },
    {
      slug: 'design-drag-drop-interface',
      title: 'Design a Drag-and-Drop Interface',
      description: 'Design a drag-and-drop Kanban board like Trello. It must support multi-column dragging, reordering, touch devices, accessibility, and real-time collaboration.',
      difficulty: 'medium',
      category: 'Frontend',
      interviewCategory: 'FRONTEND',
      estimatedMinutes: 40,
      keyTopics: ['DnD Kit', 'Accessibility', 'Real-time sync', 'State management', 'Touch events'],
      interviewerNotes: 'Probe for: DnD implementation (dnd-kit), keyboard navigation, ARIA attributes, conflict resolution for collaborative editing, optimistic updates.',
    },
    {
      slug: 'design-design-system',
      title: 'Design a Frontend Design System',
      description: 'Design a scalable design system for a company with 20 product teams. It must support multiple themes, accessibility, React and vanilla JS consumers, and a clear governance model.',
      difficulty: 'hard',
      category: 'Frontend',
      interviewCategory: 'FRONTEND',
      estimatedMinutes: 50,
      keyTopics: ['Design tokens', 'Storybook', 'Monorepo', 'Accessibility', 'Versioning'],
      interviewerNotes: 'Probe for: design token architecture, component API design, theme switching, a11y testing, breaking change management, Figma-to-code workflow.',
    },
    {
      slug: 'optimize-web-performance',
      title: 'Optimize a Slow E-commerce Frontend',
      description: 'An e-commerce site has an LCP of 6 seconds and a TBT of 2 seconds. Design the full optimization strategy to achieve Core Web Vitals green metrics.',
      difficulty: 'medium',
      category: 'Frontend',
      interviewCategory: 'FRONTEND',
      estimatedMinutes: 40,
      keyTopics: ['Core Web Vitals', 'Code splitting', 'Image optimization', 'Server rendering', 'Caching'],
      interviewerNotes: 'Probe for: LCP/TBT/CLS specific optimizations, bundle analysis, critical rendering path, image formats (WebP/AVIF), preloading, SSR/SSG consideration.',
    },
  ];

  const BACKEND_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-rest-api-saas',
      title: 'Design a REST API for a SaaS Application',
      description: 'Design the API layer for a multi-tenant SaaS project management tool. Handle authentication, authorization, rate limiting, and versioning for a B2B product.',
      difficulty: 'easy',
      category: 'Backend',
      interviewCategory: 'BACKEND',
      estimatedMinutes: 35,
      keyTopics: ['REST API design', 'Multi-tenancy', 'Authentication', 'Rate limiting', 'Versioning'],
      interviewerNotes: 'Probe for: URL structure, HTTP methods, multi-tenant isolation, JWT vs session, rate limit strategies, API versioning approach, error response format.',
    },
    {
      slug: 'design-payment-processing-backend',
      title: 'Design a Payment Processing Backend',
      description: 'Design the backend for a payment processing system that handles purchases, refunds, and subscriptions. It must be ACID-compliant, handle idempotency, and integrate with Stripe.',
      difficulty: 'hard',
      category: 'Backend',
      interviewCategory: 'BACKEND',
      estimatedMinutes: 55,
      keyTopics: ['ACID transactions', 'Idempotency', 'Distributed systems', 'Webhooks', 'Audit logging'],
      interviewerNotes: 'Probe for: idempotency keys, database transactions, webhook handling (retry + verification), audit logs, reconciliation jobs, PCI compliance considerations.',
    },
    {
      slug: 'design-background-job-system',
      title: 'Design a Background Job Processing System',
      description: 'Design a distributed job processing system that can handle millions of background jobs per day with retry logic, dead letter queues, job prioritization, and monitoring.',
      difficulty: 'medium',
      category: 'Backend',
      interviewCategory: 'BACKEND',
      estimatedMinutes: 40,
      keyTopics: ['Message queues', 'Redis', 'BullMQ', 'Idempotency', 'Dead letter queues', 'Monitoring'],
      interviewerNotes: 'Probe for: queue choice (BullMQ vs SQS), retry strategy (exponential backoff), idempotent job design, DLQ processing, job prioritization, worker scaling.',
    },
    {
      slug: 'design-realtime-notifications',
      title: 'Design a Real-Time Notification System',
      description: 'Design a notification system that delivers messages to millions of users in real-time via WebSocket, push notifications, email, and SMS with user preferences.',
      difficulty: 'medium',
      category: 'Backend',
      interviewCategory: 'BACKEND',
      estimatedMinutes: 45,
      keyTopics: ['WebSockets', 'Event-driven', 'Fan-out', 'Message queues', 'Push notifications'],
      interviewerNotes: 'Probe for: fan-out strategy (push vs pull), WebSocket connection management, message persistence, delivery guarantees, user preference management, channel routing.',
    },
  ];

  const MOBILE_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-offline-first-app',
      title: 'Design an Offline-First Mobile App',
      description: 'Design a note-taking app that works seamlessly offline. Notes must sync to the server when connectivity is restored with conflict resolution for multi-device scenarios.',
      difficulty: 'easy',
      category: 'Mobile',
      interviewCategory: 'MOBILE',
      estimatedMinutes: 30,
      keyTopics: ['Offline storage', 'Sync strategy', 'Conflict resolution', 'Background sync', 'UX'],
      interviewerNotes: 'Probe for: local storage choice (SQLite, MMKV), sync protocol design, conflict resolution strategy (last-write-wins vs CRDT), background sync implementation, user feedback.',
    },
    {
      slug: 'design-real-time-chat-app',
      title: 'Design a Real-Time Chat App',
      description: 'Design the mobile architecture for a real-time messaging app with group chats, read receipts, message status, media sharing, and push notifications.',
      difficulty: 'medium',
      category: 'Mobile',
      interviewCategory: 'MOBILE',
      estimatedMinutes: 45,
      keyTopics: ['WebSockets', 'Message persistence', 'Push notifications', 'Media upload', 'Offline queue'],
      interviewerNotes: 'Probe for: WebSocket lifecycle management on mobile, message queuing when offline, push notification deep linking, media upload strategy, read receipt implementation.',
    },
    {
      slug: 'design-location-sharing-app',
      title: 'Design a Location Sharing App',
      description: 'Design a family safety app that continuously shares GPS location between group members. Handle battery optimization, background location, privacy controls, and 100K concurrent users.',
      difficulty: 'hard',
      category: 'Mobile',
      interviewCategory: 'MOBILE',
      estimatedMinutes: 50,
      keyTopics: ['Background location', 'Battery optimization', 'Geofencing', 'WebSockets', 'Privacy'],
      interviewerNotes: 'Probe for: location update frequency strategy, battery vs accuracy trade-offs, background execution on iOS/Android, geofencing implementation, end-to-end encryption for privacy.',
    },
  ];

  const AI_ML_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-recommendation-system',
      title: 'Design a Movie Recommendation System',
      description: 'Design an ML-powered recommendation system for a streaming service with 100M users. It should provide personalized recommendations with low latency and handle cold start for new users.',
      difficulty: 'easy',
      category: 'AI/ML',
      interviewCategory: 'AI_ML',
      estimatedMinutes: 40,
      keyTopics: ['Collaborative filtering', 'Content-based filtering', 'Cold start', 'Feature engineering', 'Low latency serving'],
      interviewerNotes: 'Probe for: algorithm choice (two-tower, matrix factorization), cold start solutions (popularity, onboarding flow), feature design, offline training vs online updates, serving latency.',
    },
    {
      slug: 'design-fraud-detection-system',
      title: 'Design a Real-Time Fraud Detection System',
      description: 'Design an ML system that detects fraudulent transactions in real-time with sub-100ms latency. Handle 100K transactions/second with evolving fraud patterns.',
      difficulty: 'hard',
      category: 'AI/ML',
      interviewCategory: 'AI_ML',
      estimatedMinutes: 55,
      keyTopics: ['Real-time ML', 'Streaming features', 'Model serving', 'Concept drift', 'Imbalanced data'],
      interviewerNotes: 'Probe for: streaming feature engineering, model selection (gradient boosting vs neural network), false positive/negative trade-offs, concept drift detection, online learning strategy.',
    },
    {
      slug: 'design-rag-pipeline',
      title: 'Design a RAG-Powered Customer Support System',
      description: 'Design a Retrieval-Augmented Generation system that answers customer support questions using your knowledge base. Handle 10K queries/day with accuracy monitoring.',
      difficulty: 'medium',
      category: 'AI/ML',
      interviewCategory: 'AI_ML',
      estimatedMinutes: 45,
      keyTopics: ['RAG', 'Vector databases', 'Embeddings', 'LLM serving', 'Evaluation'],
      interviewerNotes: 'Probe for: document chunking strategy, embedding model choice, vector DB selection, retrieval quality evaluation, hallucination mitigation, fallback to human agents, latency optimization.',
    },
    {
      slug: 'design-mlops-platform',
      title: 'Design an MLOps Platform',
      description: 'Design an MLOps platform for a team of 50 data scientists. It should handle experiment tracking, model training, deployment, monitoring, and automated retraining.',
      difficulty: 'hard',
      category: 'AI/ML',
      interviewCategory: 'AI_ML',
      estimatedMinutes: 55,
      keyTopics: ['Feature store', 'Model registry', 'Pipeline orchestration', 'Model monitoring', 'Automated retraining'],
      interviewerNotes: 'Probe for: feature store design (online/offline consistency), training pipeline orchestration, model versioning, A/B testing framework, data drift vs concept drift detection, retraining triggers.',
    },
  ];

  const SECURITY_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-auth-system',
      title: 'Design a Secure Authentication System',
      description: 'Design a production authentication system for a SaaS product with social login, MFA, session management, and protection against common attacks (credential stuffing, brute force).',
      difficulty: 'easy',
      category: 'Security',
      interviewCategory: 'SECURITY',
      estimatedMinutes: 35,
      keyTopics: ['OAuth 2.0', 'MFA', 'Session management', 'Brute force protection', 'Credential stuffing'],
      interviewerNotes: 'Probe for: PKCE for social login, TOTP vs SMS MFA trade-offs, secure session storage, rate limiting and lockout strategies, device fingerprinting, breach password detection.',
    },
    {
      slug: 'security-review-api',
      title: 'Security Review: Find the Vulnerabilities',
      description: 'Review a sample API codebase and identify security vulnerabilities. The API handles user authentication, file uploads, and third-party integrations.',
      difficulty: 'medium',
      category: 'Security',
      interviewCategory: 'SECURITY',
      estimatedMinutes: 45,
      keyTopics: ['OWASP Top 10', 'Code review', 'BOLA', 'Injection', 'Mass assignment'],
      interviewerNotes: 'Probe for ability to identify: missing authorization checks (BOLA), SQL injection risks, mass assignment, missing input validation, insecure file upload, hardcoded secrets.',
    },
    {
      slug: 'design-zero-trust-network',
      title: 'Design a Zero Trust Network Architecture',
      description: 'Design a Zero Trust architecture for a company with 2000 remote employees accessing on-premise and cloud resources. Eliminate the VPN and enforce continuous verification.',
      difficulty: 'hard',
      category: 'Security',
      interviewCategory: 'SECURITY',
      estimatedMinutes: 55,
      keyTopics: ['Zero Trust', 'ZTNA', 'Identity provider', 'Microsegmentation', 'Continuous verification'],
      interviewerNotes: 'Probe for: identity-as-perimeter design, device posture verification, microsegmentation implementation, ZTNA solution choice, migration strategy from VPN, user experience trade-offs.',
    },
    {
      slug: 'incident-response-breach',
      title: 'Respond to an Active Security Breach',
      description: 'Your production database is exfiltrating data to an unknown IP. Walk through your complete incident response: detection, containment, eradication, and recovery.',
      difficulty: 'hard',
      category: 'Security',
      interviewCategory: 'SECURITY',
      estimatedMinutes: 50,
      keyTopics: ['Incident response', 'Forensics', 'Containment', 'Communication', 'Root cause analysis'],
      interviewerNotes: 'Probe for: immediate containment steps (without destroying evidence), stakeholder communication plan, forensics preservation, eradication methodology, recovery validation, postmortem.',
    },
  ];

  const DATA_ENGINEERING_QUESTIONS: QuestionData[] = [
    {
      slug: 'design-etl-pipeline',
      title: 'Design a Real-Time ETL Pipeline',
      description: 'Design an ETL pipeline that ingests data from 10 sources (APIs, databases, files) and loads it into a data warehouse. The pipeline must be idempotent, observable, and handle failures gracefully.',
      difficulty: 'easy',
      category: 'Data Engineering',
      interviewCategory: 'DATA_ENGINEERING',
      estimatedMinutes: 35,
      keyTopics: ['ETL', 'Airflow', 'Idempotency', 'Data quality', 'Error handling'],
      interviewerNotes: 'Probe for: orchestration tool choice, incremental vs full load strategy, idempotency design, data quality checks, DLQ for failed records, monitoring and alerting.',
    },
    {
      slug: 'design-streaming-analytics',
      title: 'Design a Real-Time Analytics Platform',
      description: 'Design a real-time analytics platform that processes 1M events/second from IoT devices and provides sub-second dashboards showing device health, usage patterns, and anomaly detection.',
      difficulty: 'hard',
      category: 'Data Engineering',
      interviewCategory: 'DATA_ENGINEERING',
      estimatedMinutes: 55,
      keyTopics: ['Kafka', 'Flink', 'Real-time OLAP', 'Druid', 'Lambda architecture'],
      interviewerNotes: 'Probe for: ingestion with Kafka, stream processing with Flink, real-time OLAP with Druid or Pinot, window aggregations, late data handling, data retention strategy.',
    },
    {
      slug: 'design-data-warehouse',
      title: 'Design a Cloud Data Warehouse',
      description: 'Design a Snowflake or BigQuery data warehouse for an e-commerce company. Model the data for analysts who need to answer questions about revenue, inventory, and customer behavior.',
      difficulty: 'medium',
      category: 'Data Engineering',
      interviewCategory: 'DATA_ENGINEERING',
      estimatedMinutes: 45,
      keyTopics: ['Dimensional modeling', 'Star schema', 'SCD', 'dbt', 'Data freshness'],
      interviewerNotes: 'Probe for: star vs snowflake schema choice, slowly changing dimensions strategy, grain of fact tables, dbt transformation layer, performance optimization (clustering, partitioning).',
    },
    {
      slug: 'design-data-lake-platform',
      title: 'Design a Data Lake Platform',
      description: 'Design a lakehouse architecture for a company storing 5PB of raw data. It must support structured and unstructured data, time travel, ACID transactions, and serve both analytics and ML.',
      difficulty: 'hard',
      category: 'Data Engineering',
      interviewCategory: 'DATA_ENGINEERING',
      estimatedMinutes: 55,
      keyTopics: ['Delta Lake', 'Medallion architecture', 'Data governance', 'Spark', 'Data catalog'],
      interviewerNotes: 'Probe for: table format choice (Delta/Iceberg/Hudi), medallion layer design, data catalog and lineage, ACID guarantees, Spark optimization for petabyte scale, access control.',
    },
  ];

  const IOS_QUESTIONS: QuestionData[] = [
    {
      slug: 'ios-architecture-mvvm',
      title: 'Design the Architecture for a News Reader App',
      description: 'Design a production iOS news reader app. Walk through the architecture pattern, data layer, offline caching, image loading, and how you structure the codebase to scale with a team of 8 engineers.',
      difficulty: 'easy',
      category: 'iOS Architecture',
      interviewCategory: 'IOS',
      estimatedMinutes: 35,
      keyTopics: ['MVVM / MVI', 'Combine / async-await', 'URLSession', 'Core Data / SwiftData', 'Image caching'],
      interviewerNotes: 'Probe for: architecture pattern choice (MVVM vs MVC vs TCA), Combine vs async/await preference, offline caching strategy (Core Data vs SwiftData), image loading pipeline, dependency injection, testability of ViewModels.',
    },
    {
      slug: 'ios-concurrent-networking',
      title: 'Design a Thread-Safe Networking Layer in Swift',
      description: 'Design a reusable networking layer for an iOS app that handles authentication token refresh, request retrying, request queuing, and cancellation. The layer must be thread-safe and testable.',
      difficulty: 'medium',
      category: 'iOS Networking',
      interviewCategory: 'IOS',
      estimatedMinutes: 40,
      keyTopics: ['async/await', 'Actor model', 'Token refresh race condition', 'Request deduplication', 'Mocking URLSession'],
      interviewerNotes: 'Probe for: Swift concurrency (actors for shared state), token refresh race condition handling (queue pending requests), retry policy with exponential backoff, URLProtocol for testing, Combine vs async streams.',
    },
    {
      slug: 'ios-performance-scrolling',
      title: 'Debug and Fix a Janky UICollectionView',
      description: 'A UICollectionView with image cells drops frames on scroll (below 60fps on iPhone 12). Systematically diagnose the performance issues and design a solution that achieves smooth scrolling.',
      difficulty: 'medium',
      category: 'iOS Performance',
      interviewCategory: 'IOS',
      estimatedMinutes: 40,
      keyTopics: ['Main thread offloading', 'Cell reuse', 'Image decoding', 'Instruments profiling', 'Prefetching'],
      interviewerNotes: 'Probe for: Instruments Time Profiler workflow, main thread violations, image decoding off main thread, cell reuse correctness, prefetch API, diffable data source, async image loading with cancellation on reuse.',
    },
    {
      slug: 'ios-offline-sync-conflicts',
      title: 'Design Offline-First Data Sync with Conflict Resolution',
      description: 'Design the data sync layer for a collaborative task management iOS app. Users can create and edit tasks offline, and changes must sync and merge correctly when connectivity is restored, even when multiple devices modified the same task.',
      difficulty: 'hard',
      category: 'iOS Data Sync',
      interviewCategory: 'IOS',
      estimatedMinutes: 50,
      keyTopics: ['Core Data / SwiftData', 'CloudKit', 'Conflict resolution', 'Operation queues', 'Background sync'],
      interviewerNotes: 'Probe for: local store strategy (Core Data vs SwiftData), change tracking (NSPersistentHistoryTracking), conflict resolution policy (last-write-wins vs CRDTs vs server-wins), BGAppRefreshTask for background sync, CloudKit integration trade-offs.',
    },
  ];

  const ANDROID_QUESTIONS: QuestionData[] = [
    {
      slug: 'android-architecture-clean',
      title: 'Design the Architecture for a Food Delivery Android App',
      description: 'Design a production Android food delivery app using modern Android architecture. Cover the presentation layer, domain layer, data layer, navigation, and how to handle real-time order tracking updates.',
      difficulty: 'easy',
      category: 'Android Architecture',
      interviewCategory: 'ANDROID',
      estimatedMinutes: 35,
      keyTopics: ['Clean architecture', 'ViewModel', 'StateFlow / SharedFlow', 'Room', 'Hilt / DI'],
      interviewerNotes: 'Probe for: MVVM vs MVI, Clean Architecture layers, Hilt for DI, Room for persistence, StateFlow for UI state, Kotlin Coroutines for async, Navigation component, handling order tracking via WebSocket or polling.',
    },
    {
      slug: 'android-jetpack-compose-perf',
      title: 'Optimize a Jetpack Compose Screen with Recomposition Issues',
      description: 'A Jetpack Compose feed screen recomposes excessively when any list item changes, causing dropped frames. Diagnose the cause and redesign the composable structure to minimize unnecessary recompositions.',
      difficulty: 'medium',
      category: 'Jetpack Compose',
      interviewCategory: 'ANDROID',
      estimatedMinutes: 40,
      keyTopics: ['Recomposition scope', 'remember / derivedStateOf', 'Stable / Immutable', 'LazyColumn keys', 'Layout Inspector'],
      interviewerNotes: 'Probe for: recomposition scope minimization, @Stable / @Immutable annotations, derivedStateOf for derived state, LazyColumn keys for stable identity, Layout Inspector / Composition Tracing workflow, lambda stability.',
    },
    {
      slug: 'android-background-work',
      title: 'Design a Reliable Background Upload System',
      description: 'Design a background photo upload system for an Android app that handles large file uploads reliably across process death, network changes, Doze mode, and app restarts. Uploads must resume rather than restart on failure.',
      difficulty: 'medium',
      category: 'Android Background',
      interviewCategory: 'ANDROID',
      estimatedMinutes: 40,
      keyTopics: ['WorkManager', 'Chunked uploads', 'Constraints', 'Foreground Service', 'Doze mode'],
      interviewerNotes: 'Probe for: WorkManager vs JobScheduler vs Foreground Service trade-offs, chunked upload with resume token, network constraint, battery constraint, Doze mode impact, progress tracking to UI, upload queue ordering.',
    },
    {
      slug: 'android-modularization',
      title: 'Modularize a Large Android Monolith',
      description: 'Your Android app has 500k+ lines of code in a single module and build times exceed 8 minutes. Design a modularization strategy to reduce build times, enforce architectural boundaries, and enable feature teams to work independently.',
      difficulty: 'hard',
      category: 'Android Architecture',
      interviewCategory: 'ANDROID',
      estimatedMinutes: 50,
      keyTopics: ['Feature modules', 'Build graph', 'Navigation between modules', 'Dynamic feature delivery', 'API vs impl modules'],
      interviewerNotes: 'Probe for: module types (app, feature, data, domain, core), build graph directionality, navigation between feature modules (deep links vs sealed classes), api vs impl separation for faster incremental builds, dynamic feature modules for Play Store.',
    },
  ];

  const MICROSERVICES_QUESTIONS: QuestionData[] = [
    {
      slug: 'microservices-decomposition',
      title: 'Decompose a Monolith into Microservices',
      description: 'A monolithic e-commerce application is becoming a bottleneck. Design a migration strategy to decompose it into microservices. Define the service boundaries, communication patterns, and how to migrate without downtime.',
      difficulty: 'easy',
      category: 'Microservices Design',
      interviewCategory: 'MICROSERVICES',
      estimatedMinutes: 40,
      keyTopics: ['Domain-driven design', 'Strangler fig pattern', 'Service boundaries', 'Sync vs async communication', 'Database per service'],
      interviewerNotes: 'Probe for: DDD bounded contexts for service boundary definition, strangler fig migration strategy, shared database anti-pattern, synchronous (REST/gRPC) vs asynchronous (events) communication choice, data consistency trade-offs, feature flags for gradual rollout.',
    },
    {
      slug: 'microservices-distributed-tracing',
      title: 'Design Observability for 30 Microservices',
      description: 'Your platform has 30 microservices. A user reports a checkout failure, but the error only shows in the frontend as "Something went wrong." Design the observability stack to diagnose this within 5 minutes and prevent future blind spots.',
      difficulty: 'medium',
      category: 'Observability',
      interviewCategory: 'MICROSERVICES',
      estimatedMinutes: 40,
      keyTopics: ['Distributed tracing', 'Correlation IDs', 'Structured logging', 'OpenTelemetry', 'SLO-based alerting'],
      interviewerNotes: 'Probe for: distributed tracing with OpenTelemetry, correlation ID propagation, structured logging format, trace sampling strategy, SLO definition and burn rate alerting, log aggregation (ELK/Loki), distinguishing between service errors and downstream failures.',
    },
    {
      slug: 'microservices-event-driven',
      title: 'Design an Event-Driven Order Processing System',
      description: 'Design an event-driven order processing system where placing an order triggers inventory reservation, payment processing, and notification — all as separate services. Handle partial failures, retries, and eventual consistency.',
      difficulty: 'medium',
      category: 'Event-Driven Architecture',
      interviewCategory: 'MICROSERVICES',
      estimatedMinutes: 45,
      keyTopics: ['Event sourcing', 'Saga pattern', 'Outbox pattern', 'Idempotency', 'Dead letter queues'],
      interviewerNotes: 'Probe for: choreography vs orchestration saga, outbox pattern for reliable event publishing, idempotent consumers, compensating transactions for rollback, DLQ handling, at-least-once vs exactly-once delivery trade-offs, event schema versioning.',
    },
    {
      slug: 'microservices-api-gateway',
      title: 'Design an API Gateway for a Microservices Platform',
      description: 'Design an API Gateway that serves mobile, web, and third-party clients for a platform with 40 backend services. It must handle auth, rate limiting, request routing, response aggregation, and 99.99% availability.',
      difficulty: 'hard',
      category: 'API Gateway',
      interviewCategory: 'MICROSERVICES',
      estimatedMinutes: 50,
      keyTopics: ['BFF pattern', 'Rate limiting', 'Auth offloading', 'Circuit breaking', 'Request aggregation'],
      interviewerNotes: 'Probe for: BFF (backend-for-frontend) pattern for client-specific needs, JWT validation at gateway, rate limiting per client/tier, circuit breaker for downstream failures, response aggregation vs GraphQL, traffic routing (canary/A-B), gateway availability design.',
    },
  ];

  const TESTING_QUESTIONS: QuestionData[] = [
    {
      slug: 'testing-strategy-pyramid',
      title: 'Design a Testing Strategy for a Payment API',
      description: 'Design a comprehensive testing strategy for a payment processing API. Define the right balance across unit, integration, contract, and end-to-end tests. Address how to test third-party integrations like Stripe without hitting production.',
      difficulty: 'easy',
      category: 'Testing Strategy',
      interviewCategory: 'TESTING',
      estimatedMinutes: 35,
      keyTopics: ['Test pyramid', 'Contract testing', 'Test doubles', 'Pact / consumer-driven contracts', 'Test environments'],
      interviewerNotes: 'Probe for: test pyramid shape and rationale, mocking vs stubbing vs faking Stripe, consumer-driven contract testing with Pact, database integration tests with test containers, E2E test scope boundaries, CI pipeline integration and flakiness management.',
    },
    {
      slug: 'testing-tdd-refactor',
      title: 'Refactor Legacy Code Using TDD',
      description: 'You inherit a 2000-line class with no tests. It handles order pricing with discount rules, tax calculations, and loyalty points. Design the approach to safely add tests and refactor this class without breaking production behavior.',
      difficulty: 'medium',
      category: 'TDD',
      interviewCategory: 'TESTING',
      estimatedMinutes: 40,
      keyTopics: ['Characterization tests', 'Seam injection', 'Dependency inversion', 'Incremental refactoring', 'Test coverage strategy'],
      interviewerNotes: 'Probe for: characterization tests to pin existing behavior first, identifying seams for dependency injection, strangler fig refactoring, parameterized tests for pricing rules, mutation testing to validate test quality, when NOT to write unit tests (trivial getters/setters).',
    },
    {
      slug: 'testing-flaky-e2e',
      title: 'Fix and Prevent Flaky End-to-End Tests',
      description: 'Your CI pipeline has 200 Playwright/Cypress E2E tests with a 30% flakiness rate. Tests pass locally but fail intermittently in CI. Design a systematic approach to diagnose, fix, and prevent flakiness.',
      difficulty: 'medium',
      category: 'E2E Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 40,
      keyTopics: ['Async wait strategies', 'Test isolation', 'Retry logic', 'CI environment parity', 'Quarantine pattern'],
      interviewerNotes: 'Probe for: root cause categories (timing, test pollution, environment, data), deterministic waits (waiting for network/state vs fixed sleep), test isolation (DB reset strategies), CI parallelism issues, quarantine pattern for known-flaky tests, visual snapshot testing trade-offs.',
    },
    {
      slug: 'testing-performance-load',
      title: 'Design a Load Testing Strategy for a New Feature Launch',
      description: 'Your team is launching a flash sale feature expecting 50x normal traffic for 15 minutes. Design the full load testing strategy — from test design to infrastructure validation to go/no-go criteria — before the launch.',
      difficulty: 'hard',
      category: 'Performance Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 50,
      keyTopics: ['Load profiles', 'k6 / Gatling', 'Baseline comparison', 'Bottleneck identification', 'Chaos engineering'],
      interviewerNotes: 'Probe for: realistic load profile (ramp-up, sustained, spike), test environment production parity, identifying bottlenecks (CPU, DB connections, external APIs), SLO-based go/no-go criteria, chaos testing (kill random pods), result analysis workflow, rollback plan definition.',
    },
    // ── Additional easy ──
    {
      slug: 'testing-unit-test-design',
      title: 'Design Unit Tests for a Shopping Cart Module',
      description: 'You are given a shopping cart module that handles adding/removing items, applying discount codes, and calculating totals. Design a comprehensive unit test suite for it. What do you test, what do you mock, and how do you handle edge cases?',
      difficulty: 'easy',
      category: 'Unit Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 30,
      keyTopics: ['Arrange-Act-Assert', 'Test doubles', 'Edge case identification', 'Test naming conventions', 'Test isolation'],
      interviewerNotes: 'Probe for: AAA structure, meaningful test names ("should apply 10% discount when code is SAVE10"), which logic needs mocking (e.g. external coupon API) vs inline calculation, boundary values (0 items, max quantity, 100% discount), separation between unit and integration concerns.',
    },
    {
      slug: 'testing-type-selection',
      title: 'Choose the Right Test Type for Each Scenario',
      description: 'Given 5 different scenarios — a pure discount calculation function, a REST endpoint, a user registration flow in the browser, a Kafka consumer, and a third-party payment integration — decide which test type to use for each and justify your choices.',
      difficulty: 'easy',
      category: 'Test Strategy',
      interviewCategory: 'TESTING',
      estimatedMinutes: 30,
      keyTopics: ['Testing pyramid', 'Unit vs integration vs E2E', 'Test doubles for third parties', 'Consumer-driven contracts', 'ROI of test types'],
      interviewerNotes: 'Probe for: discount calc = pure unit test; REST endpoint = integration (Supertest/TestContainers); browser flow = E2E (Playwright); Kafka consumer = component/integration with embedded broker; payment integration = contract test (Pact) + narrow integration test. Push them on WHY for each choice.',
    },
    {
      slug: 'testing-ci-quality-gates',
      title: 'Design Quality Gates for a CI/CD Pipeline',
      description: 'Your team deploys 10 times per day. Design the quality gate strategy for the CI/CD pipeline: what automated checks run at each stage, what are the pass/fail criteria, and how do you balance speed with confidence?',
      difficulty: 'easy',
      category: 'CI/CD Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 30,
      keyTopics: ['Test pyramid in CI', 'Fast feedback loop', 'Quality gates', 'Code coverage thresholds', 'Static analysis'],
      interviewerNotes: 'Probe for: pre-commit (linting, type check, unit tests < 30s), PR gates (unit + integration, coverage delta, SAST), staging (E2E smoke, contract tests), production (canary + synthetic monitoring). Ask about flakiness handling and what makes a CI pipeline trustworthy.',
    },
    // ── Additional medium ──
    {
      slug: 'testing-contract-microservices',
      title: 'Contract Testing Strategy for a Microservices Team',
      description: 'Your company has 12 microservices with 30+ API dependencies between them. Teams deploy independently. Integration tests in staging are flaky and slow. Design a contract testing strategy that lets teams deploy confidently without full-stack integration tests.',
      difficulty: 'medium',
      category: 'Contract Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 40,
      keyTopics: ['Consumer-driven contracts', 'Pact', 'can-i-deploy', 'Schema validation', 'Provider verification'],
      interviewerNotes: 'Probe for: Pact consumer-driven contracts vs provider-driven schema validation, Pact Broker and broker-as-registry, provider states, can-i-deploy gate in CI, handling asynchronous events (Pact for messaging), versioning and backward compatibility, migration from integration tests.',
    },
    {
      slug: 'testing-automation-framework',
      title: 'Build a Test Automation Framework from Scratch',
      description: 'A startup has 40 engineers and zero test automation. You are hired as the first SDET. Design and build a test automation framework for a React + Node.js e-commerce platform. What do you build first, and what architectural decisions matter most?',
      difficulty: 'medium',
      category: 'Test Automation',
      interviewCategory: 'TESTING',
      estimatedMinutes: 45,
      keyTopics: ['Framework architecture', 'Page Object Model', 'Test data management', 'Parallel execution', 'Reporting'],
      interviewerNotes: 'Probe for: start with highest-ROI tests (checkout flow, auth), Page Object Model for UI tests, API test layer (Supertest/Axios), test data strategy (factories + DB seeding), parallelization from day one, Allure or similar for reporting, CI integration, anti-patterns to avoid (record/playback tools, brittle XPath locators).',
    },
    {
      slug: 'testing-quality-diagnosis',
      title: 'Diagnose and Fix a Low-Quality Test Suite',
      description: 'You join a team where the test suite has 80% code coverage but releases still cause 5+ production incidents per month. Tests pass in CI but bugs reach production constantly. Diagnose what is wrong with the test suite and design a plan to fix it.',
      difficulty: 'medium',
      category: 'Test Quality',
      interviewCategory: 'TESTING',
      estimatedMinutes: 40,
      keyTopics: ['Mutation testing', 'Test effectiveness', 'Coverage theater', 'Integration gaps', 'Regression patterns'],
      interviewerNotes: 'Probe for: coverage theater (100% coverage, 0% assertion quality), mock overuse hiding real integration bugs, no integration/E2E tests, tests testing the wrong level, missing negative/edge cases. Solutions: mutation testing (Stryker) to find empty tests, integration test layer, production incident→test-case mapping, shift-left quality culture.',
    },
    {
      slug: 'testing-accessibility-strategy',
      title: 'Build an Accessibility Testing Strategy',
      description: 'Your company\'s product must achieve WCAG 2.1 AA compliance within 6 months for a major enterprise customer. The codebase has 200 screens. Design an accessibility testing strategy that balances automated scanning, manual testing, and developer workflow integration.',
      difficulty: 'medium',
      category: 'Accessibility Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 35,
      keyTopics: ['axe-core', 'WCAG 2.1 AA', 'Screen reader testing', 'Keyboard navigation', 'CI accessibility gates'],
      interviewerNotes: 'Probe for: automated baseline with axe-core in Playwright/CI (catches ~30% of issues), manual audit of critical flows with NVDA/VoiceOver, keyboard navigation testing protocol, color contrast validation, developer tooling (jest-axe, browser extensions), prioritization framework (severity × frequency × user impact), tracking compliance over time.',
    },
    // ── Additional hard ──
    {
      slug: 'testing-quality-engineering-org',
      title: 'Design a Quality Engineering Strategy for a Scaling Startup',
      description: 'A startup has grown from 10 to 150 engineers in 2 years. Release velocity has dropped from daily to weekly due to quality issues: 15% of deployments require hotfixes, regression testing takes 3 days, and 40% of E2E tests are flaky. Design the quality engineering transformation plan.',
      difficulty: 'hard',
      category: 'Quality Strategy',
      interviewCategory: 'TESTING',
      estimatedMinutes: 55,
      keyTopics: ['Quality culture', 'DORA metrics', 'Testing maturity model', 'Org structure', 'Shift-left strategy'],
      interviewerNotes: 'Probe for: baseline with DORA metrics (MTTR, CFR, deployment frequency), quarantine + fix flaky tests, shift unit/integration testing to developers (QE as enablers not gatekeepers), contract testing to replace brittle E2E integrations, quality champions program, measuring improvement over time (change failure rate, regression detection rate), long-term org model (embedded QE vs central QE).',
    },
    {
      slug: 'testing-ai-llm-systems',
      title: 'Testing Strategy for an AI/LLM-Powered Application',
      description: 'Your product uses GPT-4 to generate personalized workout plans and a recommendation engine that uses collaborative filtering. Design a testing strategy for both AI components — the LLM integration and the ML recommendation system — covering correctness, reliability, safety, and fairness.',
      difficulty: 'hard',
      category: 'AI/ML Testing',
      interviewCategory: 'TESTING',
      estimatedMinutes: 55,
      keyTopics: ['Prompt testing', 'LLM output validation', 'Model evaluation', 'Data drift detection', 'Fairness testing'],
      interviewerNotes: 'Probe for: LLM testing — prompt regression tests (LangSmith/Promptfoo), output schema validation (Pydantic/Zod), toxicity/safety guardrails, latency/cost monitoring, golden dataset for evaluation; ML testing — unit tests for preprocessing/feature engineering, hold-out set evaluation, statistical assertions on model metrics, A/B testing framework for model upgrades, population stability index for data drift, fairness metrics across demographic groups.',
    },
  ];

  const SCRUM_MASTER_QUESTIONS: QuestionData[] = [
    {
      slug: 'scrum-sprint-failure',
      title: 'Sprint Fails to Deliver — What Do You Do?',
      description: 'Your team is at Day 12 of a 2-week Sprint. The Sprint Goal is at risk — only 30% of committed stories are Done, a critical blocker is unresolved, and the team is demoralized. Walk through how you handle the rest of the Sprint and the retrospective.',
      difficulty: 'easy',
      category: 'Scrum Events',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 30,
      keyTopics: ['Sprint Goal', 'Impediment removal', 'Daily Scrum', 'Sprint Retrospective', 'Team morale'],
      interviewerNotes: 'Probe for: distinguishing between Sprint failure and team failure, transparent communication with stakeholders, whether to cancel Sprint vs reduce scope, blameless retrospective facilitation, concrete improvement actions with owners. Red flag: blaming the team or hiding the problem from the PO.',
    },
    {
      slug: 'scrum-stakeholder-pressure',
      title: 'Stakeholder Bypasses the Product Owner',
      description: 'A senior VP is directly messaging developers on Slack asking them to add a "quick feature" to the current Sprint. The team is already at capacity. The Product Owner doesn\'t know this is happening. As the Scrum Master, how do you handle this situation?',
      difficulty: 'easy',
      category: 'Stakeholder Management',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 25,
      keyTopics: ['Product Owner authority', 'Sprint scope protection', 'Stakeholder communication', 'Scrum values', 'Self-managing teams'],
      interviewerNotes: 'Probe for: coaching the VP on Scrum process without being adversarial, empowering the PO to control the backlog, educating the team on how to decline requests politely, making the Sprint Goal visible to stakeholders. Red flag: letting the team take on work mid-Sprint to please the VP.',
    },
    {
      slug: 'scrum-dysfunctional-retro',
      title: 'Retrospectives That Drive No Change',
      description: 'Your team has been running retrospectives for 6 months. They identify the same 3 problems every Sprint (slow code reviews, unclear requirements, broken CI) but nothing improves. How do you transform retrospectives into meaningful change?',
      difficulty: 'easy',
      category: 'Continuous Improvement',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 30,
      keyTopics: ['Retrospective formats', 'Action item ownership', 'Systemic impediments', 'Psychological safety', 'Improvement tracking'],
      interviewerNotes: 'Probe for: limiting improvement items to 1-2 max per Sprint with owners, tracking previous action items at the start of each retro, using different formats to surface new perspectives, escalating systemic issues to leadership. Red flag: just trying a different retro format without addressing accountability.',
    },
    {
      slug: 'scrum-velocity-pressure',
      title: 'Management Demands Higher Velocity',
      description: 'Leadership is tracking your team\'s velocity in a dashboard and has told the Scrum Master the team needs to "hit 60 story points per Sprint" (they currently average 38). They want you to help the team go faster. How do you respond?',
      difficulty: 'medium',
      category: 'Agile Metrics',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 35,
      keyTopics: ['Velocity misuse', 'Story points', 'Sustainable pace', 'Outcome vs output', 'Agile coaching'],
      interviewerNotes: 'Probe for: explaining why velocity is a planning tool not a performance target, the risk of story point inflation, coaching leadership to focus on business outcomes (cycle time, deployment frequency, customer satisfaction), understanding what\'s actually limiting throughput (blockers, WIP, tech debt). Red flag: agreeing to inflate estimates or pressure the team.',
    },
    {
      slug: 'scrum-team-conflict',
      title: 'Persistent Conflict Between Two Developers',
      description: 'Two senior developers on your team have a recurring conflict over code quality standards. It\'s spilling into Sprint Reviews and making other team members uncomfortable. Both report to a different Engineering Manager. How do you address this as the Scrum Master?',
      difficulty: 'medium',
      category: 'Team Dynamics',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 35,
      keyTopics: ['Conflict resolution', 'Psychological safety', 'Working agreements', 'Nonviolent communication', 'Coaching vs managing'],
      interviewerNotes: 'Probe for: 1:1 conversations with each engineer first, facilitating a structured conversation (NVC framework), proposing a working agreement on code standards, knowing when to involve Engineering Managers, distinguishing Scrum Master role (facilitation) from management (performance issues). Red flag: avoiding the conflict or treating it as "not my job."',
    },
    {
      slug: 'scrum-safe-pi-planning',
      title: 'Facilitate a Program Increment (PI) Planning Event',
      description: 'Your organization is adopting SAFe. You\'re asked to facilitate the first PI Planning event with 5 teams (60 people) planning 10 weeks of work. Walk through how you would design and run the event from preparation to execution.',
      difficulty: 'medium',
      category: 'Scaling Agile',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 45,
      keyTopics: ['SAFe PI Planning', 'ART coordination', 'Program Board', 'Team confidence vote', 'Risk identification'],
      interviewerNotes: 'Probe for: pre-PI preparation (backlog readiness, capacity planning), Day 1 agenda (business context, team breakouts, draft plans), Day 2 agenda (cross-team dependency mapping, risk ROAM, final plan review, confidence vote), how to handle remote teams, metrics to assess PI success. Red flag: treating PI Planning as a longer Sprint Planning.',
    },
    {
      slug: 'scrum-org-transformation',
      title: 'Lead an Agile Transformation for a 200-Person Engineering Organization',
      description: 'You\'ve been hired as an Agile Coach to transform a 200-person waterfall engineering organization to Agile. Leadership supports the change but middle management is resistant. The organization has annual release cycles and heavy documentation requirements. Design your transformation approach.',
      difficulty: 'hard',
      category: 'Organizational Agility',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 55,
      keyTopics: ['Change management', 'Lean Change Management', 'Kotter 8-step model', 'Pilot teams', 'Agile maturity assessment'],
      interviewerNotes: 'Probe for: starting with diagnosis (Agile fluency model, Spotify health check), running a pilot with 1-2 willing teams first, building a coalition with middle managers by showing early wins, addressing the "what\'s in it for me" for each stakeholder group, not mandating specific ceremonies but focusing on Agile principles, measuring transformation with DORA metrics and business outcomes (not Scrum adoption %). Red flag: mandating a SAFe or framework rollout without addressing culture.',
    },
    {
      slug: 'scrum-psychological-safety',
      title: 'Build Psychological Safety in a Fear-Based Culture',
      description: 'You join a new team where engineers never speak up in Sprint Reviews, retrospectives are silent, and the team lead dominates all discussions. Engineers privately tell you they\'re afraid of being blamed for bugs. Design your approach to rebuilding trust and psychological safety over 3 months.',
      difficulty: 'hard',
      category: 'Team Coaching',
      interviewCategory: 'SCRUM_MASTER',
      estimatedMinutes: 50,
      keyTopics: ['Psychological safety', 'Edmondson model', 'Blameless postmortems', 'Facilitation techniques', 'Leadership coaching'],
      interviewerNotes: 'Probe for: Edmondson\'s 4 stages of psychological safety, facilitating retrospectives with anonymous input first (menti, retrium), introducing blameless postmortems for incidents, coaching the team lead on servant leadership, small wins to build trust incrementally, measuring psychological safety (Amy Edmondson survey), involving senior leadership in modeling vulnerability. Red flag: directly confronting the team lead without building trust first.',
    },
  ];

  const PRODUCT_OWNER_QUESTIONS: QuestionData[] = [
    {
      slug: 'po-backlog-prioritization',
      title: 'Prioritize a Competing Backlog Under Pressure',
      description: 'You are the Product Owner for a B2B SaaS platform. You have 3 competing demands: the sales team wants a custom reporting feature for a key prospect, engineering wants to pay down tech debt causing frequent incidents, and customers are requesting improved onboarding. You have 2 Sprints before a major trade show. How do you prioritize?',
      difficulty: 'easy',
      category: 'Backlog Management',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 30,
      keyTopics: ['Prioritization frameworks', 'Cost of Delay', 'Stakeholder negotiation', 'Technical debt trade-offs', 'Sprint Goal clarity'],
      interviewerNotes: 'Probe for: structured prioritization (RICE, Cost of Delay, MoSCoW) rather than political decisions, how they handle the tech debt vs feature tension, how they negotiate with sales without committing the team to impossible work, what Sprint Goals they would set. Red flag: purely political decisions or committing everything without trade-off discussion.',
    },
    {
      slug: 'po-stakeholder-conflict',
      title: 'Manage Conflicting Stakeholder Demands',
      description: 'Your VP of Sales wants a custom feature built for a single enterprise client worth $500K ARR. Your VP of Product says it\'s not aligned with the product vision and will slow down the core roadmap. Engineering says it will take 3 Sprints. The CEO has been cc\'d on emails. How do you navigate this as the Product Owner?',
      difficulty: 'easy',
      category: 'Stakeholder Management',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 30,
      keyTopics: ['Stakeholder alignment', 'Business case analysis', 'Product vision', 'Opportunity cost', 'Communication strategy'],
      interviewerNotes: 'Probe for: how they frame the opportunity cost (3 Sprints = what else doesn\'t get done?), whether they build a decision framework vs just complying, how they involve the CEO without escalating unnecessarily, how they protect the team from constant interruptions. Red flag: immediately agreeing to build it or refusing without analysis.',
    },
    {
      slug: 'po-mvp-definition',
      title: 'Define the MVP for a New Product',
      description: 'Your company is entering a new market segment. You have been given 4 months and a team of 5 developers to build and launch a new product for small business invoicing. The market has 8 established competitors. Walk through how you would define, validate, and deliver the MVP.',
      difficulty: 'easy',
      category: 'Product Discovery',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 35,
      keyTopics: ['MVP definition', 'User story mapping', 'Assumption mapping', 'Competitive analysis', 'Discovery vs delivery'],
      interviewerNotes: 'Probe for: how they validate the problem before building (customer interviews, not just market research), how they define MVP scope (minimum viable, not minimum feature), story mapping to identify the walking skeleton, how they balance time-to-market with quality. Red flag: jumping straight to feature planning without discovery.',
    },
    {
      slug: 'po-metrics-failure',
      title: 'Product Metrics Show Declining Engagement',
      description: 'Your product\'s weekly active users have dropped 22% over the past 6 weeks. Retention at the 30-day mark is down from 45% to 31%. Support tickets are up 40%. You shipped 3 major features in this period. The team is proud of the work. Walk through how you diagnose and respond.',
      difficulty: 'medium',
      category: 'Product Analytics',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 40,
      keyTopics: ['Cohort analysis', 'Retention metrics', 'Feature correlation', 'Root cause analysis', 'Recovery strategy'],
      interviewerNotes: 'Probe for: distinguishing correlation from causation (the 3 features may not be the cause), segment analysis (which users are leaving?), using support tickets for qualitative signal, rolling back vs fixing vs building forward, how they communicate the situation to stakeholders. Red flag: immediately blaming the 3 features or proposing new features as the fix.',
    },
    {
      slug: 'po-technical-debt-negotiation',
      title: 'Negotiate Technical Debt Investment with Engineering',
      description: 'Your engineering team says they need a full Sprint to address critical technical debt — upgrading a core library with known security vulnerabilities, fixing a memory leak causing weekly on-call incidents, and refactoring a module that slows every new feature by 2x. You have 6 weeks to a committed release with 3 features promised to a key customer. How do you handle this?',
      difficulty: 'medium',
      category: 'Technical Debt',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 35,
      keyTopics: ['Technical debt prioritization', 'Risk assessment', 'Stakeholder communication', 'Negotiation', 'Scope trade-offs'],
      interviewerNotes: 'Probe for: risk-based prioritization (security vulnerability is non-negotiable), separating the 3 debt items by urgency, negotiating partial investment rather than zero or full Sprint, transparent communication with the customer about potential delays, how they frame tech debt to business stakeholders. Red flag: refusing all tech debt OR accepting the full Sprint without discussion.',
    },
    {
      slug: 'po-discovery-pivot',
      title: 'User Research Contradicts Your Roadmap',
      description: 'You\'ve spent 3 months roadmapping and selling a vision internally for a "smart scheduling" feature. Engineering has been planning the architecture. You now run 12 user interviews and discover that scheduling is not the primary problem — users actually struggle with task delegation across teams. The CEO is excited about the scheduling feature. How do you proceed?',
      difficulty: 'medium',
      category: 'Product Discovery',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 40,
      keyTopics: ['Pivot decision-making', 'Evidence-based product management', 'Stakeholder communication', 'Sunk cost fallacy', 'Discovery synthesis'],
      interviewerNotes: 'Probe for: how they present the research findings objectively without politics, how they frame the pivot as risk reduction not failure, whether they propose a test before full pivot (validate delegation hypothesis too), managing the CEO relationship. Red flag: either ignoring the research to protect the roadmap OR pivoting immediately without further validation.',
    },
    {
      slug: 'po-launch-failure',
      title: 'Feature Launched But No One Is Using It',
      description: 'You shipped a highly anticipated search improvement feature 6 weeks ago. Engineering spent 2 Sprints on it. Adoption is at 3% despite 80% of users encountering the search results page daily. Customer success hasn\'t mentioned it in their calls. How do you diagnose the failure and decide what to do next?',
      difficulty: 'medium',
      category: 'Product Analytics',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 35,
      keyTopics: ['Feature adoption', 'Discoverability', 'Onboarding', 'Sunk cost analysis', 'Build-measure-learn'],
      interviewerNotes: 'Probe for: diagnosing the adoption gap (discoverability? UX? wrong problem? no communication to users?), distinguishing "feature isn\'t discoverable" from "feature doesn\'t solve a real problem", what minimum signal would justify investing more vs abandoning, how they communicate this outcome to stakeholders. Red flag: adding more features to rescue the feature, or quietly abandoning it without learning.',
    },
    {
      slug: 'po-remote-team-alignment',
      title: 'Maintaining Product Alignment Across 3 Remote Teams',
      description: 'Your product has grown and is now built by 3 Scrum teams across 3 time zones. Each team has its own PO (you manage the other two as lead PO). Teams are building features that sometimes conflict, creating duplicate work and UX inconsistency. Customers are noticing. Design a system to keep all three teams aligned without creating a bureaucratic overhead.',
      difficulty: 'hard',
      category: 'Scaling Product',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 50,
      keyTopics: ['Multi-team coordination', 'Shared product vision', 'Dependency management', 'PO synchronization', 'Design system governance'],
      interviewerNotes: 'Probe for: shared product vision artifact that all 3 teams reference, cross-team backlog refinement sessions, dependency mapping and explicit inter-team contracts, design system / component library ownership, PO sync cadence without creating a mini-waterfall. Red flag: creating a central "architecture committee" that becomes a bottleneck or expecting Scrum Masters to solve product alignment problems.',
    },
    {
      slug: 'po-build-vs-buy',
      title: 'Build vs Buy vs Partner Decision for a Core Capability',
      description: 'Your product needs a payment processing capability. You have three options: (1) build in-house using Stripe APIs — 3 months, full control, ongoing maintenance; (2) embed a third-party payment product as a white-label — 6 weeks, limited customization, revenue share; (3) partner with a fintech — 2 weeks to integrate, shared customer relationship, risk of lock-in. You\'re a fintech startup trying to reach $1M ARR in 9 months. Walk through your decision framework.',
      difficulty: 'hard',
      category: 'Product Strategy',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 50,
      keyTopics: ['Build vs buy framework', 'Core vs context', 'Opportunity cost', 'Strategic differentiation', 'Risk analysis'],
      interviewerNotes: 'Probe for: applying "core vs context" — is payments a differentiator or table stakes?, time-to-market impact on $1M ARR goal, total cost of ownership for each option, lock-in risk assessment, how they involve engineering and legal in the decision, what reversibility looks like. Red flag: purely financial analysis without strategic framing, or choosing "build" because it feels like more control.',
    },
    {
      slug: 'po-product-strategy-decline',
      title: 'Revive a Declining Product',
      description: 'You join a company as Head of Product for their flagship product: a project management tool with 50,000 users but declining MRR (down 8% quarter-over-quarter for 3 quarters). Churn is at 6% monthly. The team has been shipping features but growth has stalled. You have 12 months before the board considers sunsetting the product. Design your strategy.',
      difficulty: 'hard',
      category: 'Product Strategy',
      interviewCategory: 'PRODUCT_OWNER',
      estimatedMinutes: 55,
      keyTopics: ['Churn analysis', 'Product-market fit', 'Jobs-to-be-done', 'Cohort retention', 'Strategic repositioning'],
      interviewerNotes: 'Probe for: starting with diagnosis not solutions (churn interviews, cohort retention analysis, JTBD research to understand why people leave), identifying the core retained segment to double down on, stopping feature output in favor of outcome focus, communicating the recovery plan to the board with leading indicators. Red flag: immediately proposing features, or treating this as a marketing problem rather than a product-market fit problem.',
    },
  ];

  // ─── Batch 5: Missing Agile & Process categories ────────────────

  const SAFE_QUESTIONS: QuestionData[] = [
    { slug: 'safe-art-planning', title: 'SAFe ART Planning Event', description: 'You are the Release Train Engineer for an Agile Release Train with 8 teams. Plan and facilitate a PI Planning event: objectives, dependencies, risks, and team capacity.', difficulty: 'easy', category: 'SAFe', interviewCategory: 'SAFE', estimatedMinutes: 30, keyTopics: ['PI Planning', 'ART', 'Program Board', 'WSJF', 'Capacity allocation'], interviewerNotes: 'Probe for: two-day PI Planning structure, management presenting vision, teams drafting plans and identifying dependencies, program board for cross-team visibility, confidence vote mechanism.' },
    { slug: 'safe-portfolio-kanban', title: 'SAFe Portfolio Kanban and Lean Budgets', description: 'Design a portfolio-level Kanban system for a company with 3 ARTs and 20+ teams. Include epic intake, lean business cases, and participatory budgeting.', difficulty: 'medium', category: 'SAFe', interviewCategory: 'SAFE', estimatedMinutes: 40, keyTopics: ['Portfolio Kanban', 'Lean business case', 'Epic hypothesis', 'Guardrails', 'Participatory budgeting'], interviewerNotes: 'Probe for: epic funnel from idea to analysis to implementation, lean business case with hypothesis and MVP, guardrails to constrain spending without micromanaging, how ARTs pull work vs being pushed.' },
    { slug: 'safe-lean-agile-transformation', title: 'SAFe Lean-Agile Transformation Strategy', description: 'A 500-person engineering org wants to adopt SAFe. They currently use ad-hoc Scrum with no cross-team coordination. Design the transformation roadmap.', difficulty: 'hard', category: 'SAFe', interviewCategory: 'SAFE', estimatedMinutes: 50, keyTopics: ['SAFe implementation roadmap', 'Leading SAFe training', 'Value streams', 'ART launch', 'Inspect & Adapt'], interviewerNotes: 'Probe for: starting with value stream identification, training leaders first, launching one ART as a pilot, measuring flow metrics before/after, common anti-patterns like "SAFe-fall".' },
  ];

  const SPRINT_PLANNING_QUESTIONS: QuestionData[] = [
    { slug: 'sprint-planning-capacity', title: 'Sprint Planning: Capacity and Commitment', description: 'Your team of 6 developers is planning a 2-week sprint. Two members are on PTO for 3 days each. Walk through how you determine capacity and select work.', difficulty: 'easy', category: 'Sprint Planning', interviewCategory: 'SPRINT_PLANNING', estimatedMinutes: 25, keyTopics: ['Capacity planning', 'Velocity', 'Story points', 'Sprint goal', 'Definition of Ready'], interviewerNotes: 'Probe for: calculating available hours, using historical velocity as guide not commitment, setting a sprint goal before selecting stories, checking Definition of Ready, leaving buffer for unknowns.' },
    { slug: 'sprint-planning-dependencies', title: 'Handling Cross-Team Dependencies in Sprint Planning', description: 'During sprint planning, your team identifies 3 dependencies on another team that is also mid-sprint. How do you handle this without blocking your sprint goal?', difficulty: 'medium', category: 'Sprint Planning', interviewCategory: 'SPRINT_PLANNING', estimatedMinutes: 35, keyTopics: ['Dependency management', 'Sprint goal negotiation', 'API contracts', 'Stubs and mocks', 'Scrum of Scrums'], interviewerNotes: 'Probe for: defining API contracts upfront, using stubs/mocks to unblock, escalating via Scrum of Scrums, potentially adjusting sprint goal to avoid blocked items, making dependencies visible on the board.' },
    { slug: 'sprint-planning-anti-patterns', title: 'Sprint Planning Anti-Patterns and Fixes', description: 'Your team consistently overcommits in sprint planning, achieving only 60% of planned work. Diagnose the root causes and propose a systematic fix.', difficulty: 'hard', category: 'Sprint Planning', interviewCategory: 'SPRINT_PLANNING', estimatedMinutes: 45, keyTopics: ['Overcommitment', 'Estimation accuracy', 'Planning poker', 'Yesterday\'s weather', 'Sprint goal focus'], interviewerNotes: 'Probe for: using yesterday\'s weather (actual velocity) not aspirational, splitting large stories before planning, PO pre-refinement to reduce planning uncertainty, focusing on sprint goal not story count, tracking planned vs actual over time.' },
  ];

  const RETROSPECTIVES_QUESTIONS: QuestionData[] = [
    { slug: 'retro-formats', title: 'Choosing the Right Retrospective Format', description: 'Your team has been doing "What went well / What didn\'t / Actions" for 6 months and engagement is dropping. Propose 3 alternative formats and when to use each.', difficulty: 'easy', category: 'Retrospectives', interviewCategory: 'RETROSPECTIVES', estimatedMinutes: 25, keyTopics: ['Retro formats', 'Sailboat', '4Ls', 'Timeline', 'Engagement'], interviewerNotes: 'Probe for: Sailboat (wind/anchors/rocks/island), 4Ls (Liked/Learned/Lacked/Longed for), Timeline for complex sprints, varying format to prevent staleness, remote-friendly adaptations.' },
    { slug: 'retro-psychological-safety', title: 'Building Psychological Safety in Retrospectives', description: 'You join a new team where retrospectives are silent — nobody raises issues. The team lead dominates discussions. Design a strategy to build psychological safety.', difficulty: 'medium', category: 'Retrospectives', interviewCategory: 'RETROSPECTIVES', estimatedMinutes: 35, keyTopics: ['Psychological safety', 'Silent brainstorming', 'Anonymous input', '1-on-1 prep', 'Facilitation techniques'], interviewerNotes: 'Probe for: starting with anonymous input tools, silent brainstorming before discussion, establishing ground rules, addressing power dynamics (leader speaks last), celebrating vulnerability, following through on action items to build trust.' },
    { slug: 'retro-systemic-issues', title: 'Using Retrospectives to Address Systemic Issues', description: 'Over 4 sprints, your team\'s retrospective actions keep repeating: "improve test coverage" and "reduce meetings." These never get resolved. Design a retrospective that drives systemic change.', difficulty: 'hard', category: 'Retrospectives', interviewCategory: 'RETROSPECTIVES', estimatedMinutes: 45, keyTopics: ['Root cause analysis', 'Systemic improvement', '5 Whys', 'Improvement backlog', 'Management escalation'], interviewerNotes: 'Probe for: using 5 Whys or fishbone diagrams to dig deeper, creating an improvement backlog with owners and deadlines, escalating systemic issues (too many meetings) to management, measuring improvement sprint over sprint, dedicating sprint capacity to tech debt.' },
  ];

  const AGILE_METRICS_QUESTIONS: QuestionData[] = [
    { slug: 'agile-metrics-flow', title: 'Flow Metrics: Lead Time, Cycle Time, and Throughput', description: 'Explain lead time, cycle time, and throughput. Your team\'s cycle time increased from 3 to 7 days over 2 months. Diagnose and propose solutions.', difficulty: 'easy', category: 'Agile Metrics', interviewCategory: 'AGILE_METRICS', estimatedMinutes: 30, keyTopics: ['Lead time', 'Cycle time', 'Throughput', 'WIP limits', 'Cumulative flow diagram'], interviewerNotes: 'Probe for: distinction between lead time (request to delivery) and cycle time (work started to done), using CFD to visualize bottlenecks, WIP limits to reduce context switching, looking at queue times not just active work time.' },
    { slug: 'agile-metrics-dashboard', title: 'Design an Agile Team Health Dashboard', description: 'Design a dashboard for engineering leadership showing team health across 12 Scrum teams. Include delivery, quality, and team happiness metrics.', difficulty: 'medium', category: 'Agile Metrics', interviewCategory: 'AGILE_METRICS', estimatedMinutes: 40, keyTopics: ['Velocity trends', 'Defect rate', 'Sprint goal achievement', 'Team happiness', 'Deployment frequency'], interviewerNotes: 'Probe for: avoiding vanity metrics (velocity comparison between teams), focusing on trends not absolutes, including DORA metrics (deployment frequency, lead time, MTTR, change failure rate), team self-assessment for happiness, sprint goal hit rate as reliability indicator.' },
    { slug: 'agile-metrics-gaming', title: 'Preventing Metric Gaming in Agile Teams', description: 'Leadership introduced a KPI: "increase velocity by 20% per quarter." Teams started inflating story points. How do you fix the incentive structure?', difficulty: 'hard', category: 'Agile Metrics', interviewCategory: 'AGILE_METRICS', estimatedMinutes: 45, keyTopics: ['Goodhart\'s Law', 'Outcome metrics', 'Leading indicators', 'Metric gaming', 'Value-based measurement'], interviewerNotes: 'Probe for: Goodhart\'s Law (measure becomes target becomes gamed), shifting from output (velocity) to outcome (customer value delivered), using flow metrics instead, pairing metrics (speed + quality), separating team metrics from individual performance reviews.' },
  ];

  const RELEASE_MANAGEMENT_QUESTIONS: QuestionData[] = [
    { slug: 'release-strategy-saas', title: 'Release Strategy for a SaaS Product', description: 'Design a release strategy for a B2B SaaS product with 500 enterprise customers. Include release cadence, feature flags, canary rollouts, and rollback procedures.', difficulty: 'easy', category: 'Release Management', interviewCategory: 'RELEASE_MANAGEMENT', estimatedMinutes: 30, keyTopics: ['Release cadence', 'Feature flags', 'Canary deployment', 'Rollback', 'Release notes'], interviewerNotes: 'Probe for: weekly or bi-weekly release cadence, feature flags for progressive rollout, canary to 5% then 25% then 100%, automated rollback on error rate spike, customer communication plan for breaking changes.' },
    { slug: 'release-hotfix-process', title: 'Emergency Hotfix Release Process', description: 'Production is down due to a data corruption bug. Design the emergency hotfix process: who gets involved, how the fix is tested, and how to prevent regression.', difficulty: 'medium', category: 'Release Management', interviewCategory: 'RELEASE_MANAGEMENT', estimatedMinutes: 35, keyTopics: ['Hotfix branch', 'Incident commander', 'Smoke testing', 'Cherry-pick', 'Post-mortem'], interviewerNotes: 'Probe for: incident commander making release decisions, hotfix branch from production tag, abbreviated but real testing (smoke + affected area), cherry-pick to main after release, post-mortem to prevent recurrence, communication to affected customers.' },
    { slug: 'release-multi-team-coordination', title: 'Coordinating Releases Across Multiple Teams', description: 'You manage releases for a platform with 6 teams shipping to the same deployment. Teams have different sprint cadences. Design a release coordination strategy.', difficulty: 'hard', category: 'Release Management', interviewCategory: 'RELEASE_MANAGEMENT', estimatedMinutes: 45, keyTopics: ['Release train', 'Integration testing', 'Contract testing', 'Release readiness', 'Dependency management'], interviewerNotes: 'Probe for: release train with fixed cadence, feature flags to decouple deploy from release, contract testing between services, release readiness checklist, automated integration tests, release coordinator role.' },
  ];

  const STAKEHOLDER_MANAGEMENT_QUESTIONS: QuestionData[] = [
    { slug: 'stakeholder-conflicting-priorities', title: 'Managing Conflicting Stakeholder Priorities', description: 'Sales wants Feature A (large deal), CTO wants technical debt reduction, and Support wants bug fixes. You have capacity for one. How do you decide and communicate?', difficulty: 'easy', category: 'Stakeholder Management', interviewCategory: 'STAKEHOLDER_MANAGEMENT', estimatedMinutes: 30, keyTopics: ['Priority frameworks', 'WSJF', 'Stakeholder alignment', 'Transparency', 'Trade-off communication'], interviewerNotes: 'Probe for: using a framework (WSJF, RICE) not politics, making trade-offs transparent to all stakeholders, involving stakeholders in prioritization session, communicating "not now" vs "never", documenting decisions for accountability.' },
    { slug: 'stakeholder-executive-reporting', title: 'Executive Reporting for Agile Teams', description: 'The VP of Engineering wants a monthly progress report from your 4 Agile teams. They come from a waterfall background and expect Gantt charts. Design the reporting approach.', difficulty: 'medium', category: 'Stakeholder Management', interviewCategory: 'STAKEHOLDER_MANAGEMENT', estimatedMinutes: 35, keyTopics: ['Executive reporting', 'Outcome metrics', 'Roadmap communication', 'Burn-up charts', 'Risk register'], interviewerNotes: 'Probe for: burn-up charts as Gantt alternative, reporting outcomes not output, Now/Next/Later roadmap format, risk register with mitigations, demo-based progress showing working software, educating stakeholders without preaching.' },
    { slug: 'stakeholder-scope-creep', title: 'Handling Scope Creep from Senior Stakeholders', description: 'The CEO keeps adding "small" features mid-sprint via direct messages to developers, bypassing the PO and disrupting sprint commitments. How do you address this?', difficulty: 'hard', category: 'Stakeholder Management', interviewCategory: 'STAKEHOLDER_MANAGEMENT', estimatedMinutes: 45, keyTopics: ['Scope creep', 'Sprint protection', 'Escalation', 'Process agreement', 'Cost of delay'], interviewerNotes: 'Probe for: private conversation with CEO (not public confrontation), showing impact of mid-sprint changes on delivery, establishing a fast-track intake process, making the cost visible (if we add X, Y slips), getting PO and SM aligned before the conversation.' },
  ];

  // ─── Batch 6: Missing Product Management categories ────────────────

  const PRODUCT_STRATEGY_QUESTIONS: QuestionData[] = [
    { slug: 'prodstrat-vision-mission', title: 'Crafting a Product Vision and Strategy', description: 'You are the new Head of Product for a B2B analytics tool. Define the product vision, strategic pillars, and success metrics for the next 2 years.', difficulty: 'easy', category: 'Product Strategy', interviewCategory: 'PRODUCT_STRATEGY', estimatedMinutes: 30, keyTopics: ['Product vision', 'Strategic pillars', 'North star metric', 'OKRs', 'Market positioning'], interviewerNotes: 'Probe for: vision as aspirational future state, 3-4 strategic pillars that focus investment, choosing a North Star metric that reflects customer value, OKRs to operationalize strategy, competitive positioning.' },
    { slug: 'prodstrat-market-entry', title: 'Go-to-Market Strategy for a New Product', description: 'Your company is launching a developer tool in a crowded market (CI/CD). Design the go-to-market strategy: positioning, pricing, channels, and launch plan.', difficulty: 'medium', category: 'Product Strategy', interviewCategory: 'PRODUCT_STRATEGY', estimatedMinutes: 40, keyTopics: ['GTM strategy', 'Positioning', 'Developer marketing', 'Freemium model', 'Community-led growth'], interviewerNotes: 'Probe for: positioning against incumbents (what\'s the wedge?), developer-specific channels (DevRel, docs, GitHub, Hacker News), freemium with clear upgrade triggers, measuring activation funnel, content-led vs sales-led motion.' },
    { slug: 'prodstrat-pivot-decision', title: 'When to Pivot: Strategy Under Uncertainty', description: 'Your product has 2,000 users but declining engagement after 18 months. You have 9 months of runway. Analyze whether to pivot, persevere, or shut down, and present your framework.', difficulty: 'hard', category: 'Product Strategy', interviewCategory: 'PRODUCT_STRATEGY', estimatedMinutes: 50, keyTopics: ['Pivot framework', 'Product-market fit', 'Runway analysis', 'Cohort retention', 'Jobs-to-be-done'], interviewerNotes: 'Probe for: diagnosing PMF (retention curves, NPS, must-have survey), cohort analysis to find retained segment, JTBD interviews with churned users, pivot options (zoom-in, zoom-out, customer segment, platform), financial runway vs pivot timeline.' },
  ];

  const PRODUCT_DISCOVERY_QUESTIONS: QuestionData[] = [
    { slug: 'proddiscovery-opportunity-tree', title: 'Opportunity Solution Trees for Discovery', description: 'Your team needs to improve onboarding completion rate (currently 35%). Use the Opportunity Solution Tree framework to structure your discovery process.', difficulty: 'easy', category: 'Product Discovery', interviewCategory: 'PRODUCT_DISCOVERY', estimatedMinutes: 30, keyTopics: ['Opportunity Solution Tree', 'Desired outcome', 'Opportunity mapping', 'Solution ideation', 'Assumption testing'], interviewerNotes: 'Probe for: starting with the desired outcome at the top, mapping opportunities from user research, brainstorming multiple solutions per opportunity, identifying riskiest assumptions, designing cheap experiments to test assumptions.' },
    { slug: 'proddiscovery-dual-track', title: 'Dual-Track Agile: Balancing Discovery and Delivery', description: 'Your team spends 100% of capacity on delivery with no time for discovery. Users are churning because features miss the mark. Design a dual-track process.', difficulty: 'medium', category: 'Product Discovery', interviewCategory: 'PRODUCT_DISCOVERY', estimatedMinutes: 40, keyTopics: ['Dual-track agile', 'Discovery sprint', 'Prototype testing', 'Assumption mapping', 'Continuous discovery'], interviewerNotes: 'Probe for: allocating 20-30% capacity to discovery, weekly user interviews (continuous discovery), prototype testing before building, assumption mapping to de-risk before sprint planning, PM+Designer leading discovery while devs deliver.' },
    { slug: 'proddiscovery-validate-enterprise', title: 'Validating a New Enterprise Feature', description: 'Your sales team says "customers need SSO and audit logs." You suspect it\'s a negotiation tactic, not a real need. Design a discovery process to validate the demand.', difficulty: 'hard', category: 'Product Discovery', interviewCategory: 'PRODUCT_DISCOVERY', estimatedMinutes: 45, keyTopics: ['Customer interviews', 'Fake door test', 'Willingness to pay', 'Demand validation', 'Sales-product alignment'], interviewerNotes: 'Probe for: interviewing actual end users not just buyers, separating "nice to have" from "deal breaker", fake door or Wizard of Oz test, checking if competitors have it, willingness-to-pay analysis, establishing sales-product communication protocol.' },
  ];

  const ROADMAPPING_QUESTIONS: QuestionData[] = [
    { slug: 'roadmap-now-next-later', title: 'Now/Next/Later Roadmap Format', description: 'Your CEO wants a 12-month feature roadmap with dates. You believe in outcome-based planning. Present a Now/Next/Later roadmap and justify the approach.', difficulty: 'easy', category: 'Roadmapping', interviewCategory: 'ROADMAPPING', estimatedMinutes: 30, keyTopics: ['Now/Next/Later', 'Outcome-based roadmap', 'Theme-based planning', 'Stakeholder expectations', 'Uncertainty communication'], interviewerNotes: 'Probe for: Now (committed, high confidence), Next (planned, medium confidence), Later (exploring, low confidence), framing in outcomes not features, handling stakeholders who want dates, communicating uncertainty honestly.' },
    { slug: 'roadmap-multi-product', title: 'Multi-Product Roadmap Coordination', description: 'You manage 3 products that share a platform. Each has its own PM and roadmap. Design a coordinated roadmap process that balances autonomy with platform coherence.', difficulty: 'medium', category: 'Roadmapping', interviewCategory: 'ROADMAPPING', estimatedMinutes: 40, keyTopics: ['Multi-product roadmap', 'Platform strategy', 'Shared services', 'Dependency mapping', 'Quarterly planning'], interviewerNotes: 'Probe for: quarterly planning cadence for cross-product alignment, platform team with its own roadmap, dependency mapping across products, shared OKRs for platform investments, balancing product autonomy with platform consistency.' },
    { slug: 'roadmap-pivot-mid-quarter', title: 'Replanning a Roadmap After a Strategic Shift', description: 'Two months into Q3, the CEO announces a pivot to enterprise. Your consumer roadmap is 60% complete. How do you replan without destroying team morale or wasting completed work?', difficulty: 'hard', category: 'Roadmapping', interviewCategory: 'ROADMAPPING', estimatedMinutes: 45, keyTopics: ['Strategic pivot', 'Sunk cost', 'Team communication', 'Reuse assessment', 'Transition planning'], interviewerNotes: 'Probe for: assessing what completed work can be reused for enterprise, transparent communication about the "why", not treating pivot as failure, gradual transition plan, protecting team morale by involving them in the new roadmap, setting realistic expectations with leadership.' },
  ];

  const USER_STORY_MAPPING_QUESTIONS: QuestionData[] = [
    { slug: 'story-map-mvp', title: 'Story Mapping to Define an MVP', description: 'You\'re building a food delivery app. Use story mapping to identify the MVP scope: user activities, backbone, walking skeleton, and release slices.', difficulty: 'easy', category: 'User Story Mapping', interviewCategory: 'USER_STORY_MAPPING', estimatedMinutes: 30, keyTopics: ['Story map', 'Backbone', 'Walking skeleton', 'Release slices', 'MVP scope'], interviewerNotes: 'Probe for: user activities as columns (browse, order, pay, track), backbone as high-level steps, detail stories below each backbone item, horizontal line for MVP cut, walking skeleton as thinnest end-to-end slice.' },
    { slug: 'story-map-existing-product', title: 'Story Mapping for Feature Redesign', description: 'Your team is redesigning the checkout flow. Current conversion is 45%. Use story mapping to identify pain points and plan the redesign incrementally.', difficulty: 'medium', category: 'User Story Mapping', interviewCategory: 'USER_STORY_MAPPING', estimatedMinutes: 35, keyTopics: ['Current state mapping', 'Pain point identification', 'Incremental delivery', 'A/B testing', 'Conversion optimization'], interviewerNotes: 'Probe for: mapping current flow first (as-is), identifying drop-off points with data, designing to-be flow with story map, releasing incrementally with A/B tests, measuring conversion at each step.' },
    { slug: 'story-map-complex-workflow', title: 'Story Mapping a Complex Multi-Role Workflow', description: 'You\'re building an invoice approval system with 4 roles (submitter, approver, finance, admin). Story map the workflow showing role interactions and release strategy.', difficulty: 'hard', category: 'User Story Mapping', interviewCategory: 'USER_STORY_MAPPING', estimatedMinutes: 45, keyTopics: ['Multi-role story map', 'Swim lanes', 'Workflow dependencies', 'Release strategy', 'Edge cases'], interviewerNotes: 'Probe for: using swim lanes per role, mapping the happy path first then edge cases, identifying approval chain dependencies, release 1 = basic submit+approve, release 2 = multi-level approval, handling rejection/revision loops.' },
  ];

  const PRIORITIZATION_QUESTIONS: QuestionData[] = [
    { slug: 'prioritization-frameworks', title: 'Comparing Prioritization Frameworks', description: 'You have 20 feature requests and capacity for 5. Compare RICE, MoSCoW, and WSJF frameworks. Which would you use and why?', difficulty: 'easy', category: 'Prioritization', interviewCategory: 'PRIORITIZATION', estimatedMinutes: 30, keyTopics: ['RICE', 'MoSCoW', 'WSJF', 'Cost of delay', 'Scoring models'], interviewerNotes: 'Probe for: RICE for quantitative scoring (Reach, Impact, Confidence, Effort), MoSCoW for stakeholder alignment, WSJF for flow-based teams (cost of delay / job size), knowing when each is appropriate, acknowledging no framework removes judgment.' },
    { slug: 'prioritization-competing-data', title: 'Data-Driven Prioritization with Conflicting Signals', description: 'Analytics shows Feature A has high usage but low satisfaction. Feature B has low usage but users love it. Feature C has high requested demand but no usage data. How do you prioritize?', difficulty: 'medium', category: 'Prioritization', interviewCategory: 'PRIORITIZATION', estimatedMinutes: 40, keyTopics: ['Usage vs satisfaction', 'Opportunity score', 'Customer segments', 'Experiment design', 'Qualitative + quantitative'], interviewerNotes: 'Probe for: A needs improvement not deprioritization (high usage = high impact), B may need better discovery/onboarding, C needs fake door or prototype validation, combining quant and qual data, Kano model for categorization.' },
    { slug: 'prioritization-tech-debt-vs-features', title: 'Prioritizing Tech Debt Against Revenue Features', description: 'Engineering says "we need 2 sprints for tech debt or velocity will drop 40%." Sales says "we need Feature X or we lose a $500K deal." You have 1 sprint of capacity. Decide.', difficulty: 'hard', category: 'Prioritization', interviewCategory: 'PRIORITIZATION', estimatedMinutes: 45, keyTopics: ['Tech debt quantification', 'Revenue impact', 'Compound interest', 'Negotiation', 'Split approach'], interviewerNotes: 'Probe for: quantifying tech debt cost (40% velocity = X dollars/quarter), understanding if the $500K deal is real or aspirational, exploring a split (1 sprint tech debt + partial feature), making tech debt visible to business stakeholders, establishing ongoing tech debt budget.' },
  ];

  const AB_TESTING_QUESTIONS: QuestionData[] = [
    { slug: 'ab-testing-basics', title: 'Designing an A/B Test for a Checkout Flow', description: 'Your team wants to test a new checkout layout. Design the A/B test: hypothesis, sample size, success metrics, duration, and statistical significance threshold.', difficulty: 'easy', category: 'A/B Testing', interviewCategory: 'AB_TESTING', estimatedMinutes: 30, keyTopics: ['Hypothesis', 'Sample size', 'Statistical significance', 'p-value', 'Minimum detectable effect'], interviewerNotes: 'Probe for: clear hypothesis (new layout increases conversion by X%), calculating required sample size based on baseline rate and MDE, primary vs guardrail metrics, running duration to capture weekly patterns, significance level (p<0.05).' },
    { slug: 'ab-testing-multi-variant', title: 'Multi-Variant Testing Strategy', description: 'You need to test 3 pricing page variants, 2 CTA colors, and 2 headline options simultaneously. Design the experiment strategy to avoid interaction effects.', difficulty: 'medium', category: 'A/B Testing', interviewCategory: 'AB_TESTING', estimatedMinutes: 40, keyTopics: ['Multivariate testing', 'Factorial design', 'Interaction effects', 'Traffic allocation', 'Sequential testing'], interviewerNotes: 'Probe for: full factorial vs fractional factorial design, understanding interaction effects (price + CTA may interact), traffic requirements for multivariate (much higher), alternative: sequential A/B tests for lower traffic, when to use multi-armed bandit vs traditional A/B.' },
    { slug: 'ab-testing-pitfalls', title: 'A/B Testing Pitfalls and Statistical Traps', description: 'Your team stopped an A/B test early because it showed p=0.04 after 3 days. The final results at 2 weeks showed no significance. What went wrong and how do you prevent it?', difficulty: 'hard', category: 'A/B Testing', interviewCategory: 'AB_TESTING', estimatedMinutes: 45, keyTopics: ['Peeking problem', 'Multiple comparisons', 'Novelty effect', 'Simpson\'s paradox', 'Sequential testing'], interviewerNotes: 'Probe for: peeking problem (checking significance repeatedly inflates false positives), pre-registering sample size and duration, novelty/primacy effects in early data, Simpson\'s paradox in segmented results, solutions like sequential testing or Bayesian methods.' },
  ];

  const PRODUCT_LED_GROWTH_QUESTIONS: QuestionData[] = [
    { slug: 'plg-freemium-design', title: 'Designing a Freemium Model for PLG', description: 'You\'re transitioning a sales-led SaaS product to product-led growth. Design the freemium tier: what to include, usage limits, and upgrade triggers.', difficulty: 'easy', category: 'Product-Led Growth', interviewCategory: 'PRODUCT_LED_GROWTH', estimatedMinutes: 30, keyTopics: ['Freemium design', 'Value metric', 'Upgrade triggers', 'Time-to-value', 'Activation'], interviewerNotes: 'Probe for: including enough value for users to experience the aha moment, choosing the right value metric (seats, usage, features), natural upgrade triggers that align with growing value, not crippling the free tier so much it creates bad impression.' },
    { slug: 'plg-activation-funnel', title: 'Optimizing the Activation Funnel', description: 'Your PLG product has 10,000 signups/month but only 8% reach the activation milestone. Diagnose the funnel and design experiments to improve activation.', difficulty: 'medium', category: 'Product-Led Growth', interviewCategory: 'PRODUCT_LED_GROWTH', estimatedMinutes: 40, keyTopics: ['Activation funnel', 'Aha moment', 'Onboarding optimization', 'Behavioral cohorts', 'Product analytics'], interviewerNotes: 'Probe for: defining the aha moment (what action correlates with retention?), mapping the signup-to-activation funnel steps, identifying biggest drop-off point, designing targeted experiments (tooltip tours, email nudges, templates), behavioral cohort analysis.' },
    { slug: 'plg-enterprise-hybrid', title: 'PLG to Enterprise: Hybrid GTM Strategy', description: 'Your PLG product has 50,000 free users and $2M ARR from self-serve. The CEO wants to sell to enterprises ($100K+ deals). Design the hybrid PLG + sales-led strategy.', difficulty: 'hard', category: 'Product-Led Growth', interviewCategory: 'PRODUCT_LED_GROWTH', estimatedMinutes: 50, keyTopics: ['PLG + sales hybrid', 'Product-qualified leads', 'Enterprise features', 'Usage-based pricing', 'Customer success'], interviewerNotes: 'Probe for: product-qualified lead (PQL) definition based on usage signals, when to inject sales touch, enterprise features (SSO, RBAC, audit logs) as upgrade trigger, usage-based pricing that scales with value, customer success for expansion revenue.' },
  ];

  const MARKET_RESEARCH_QUESTIONS: QuestionData[] = [
    { slug: 'market-research-competitor', title: 'Competitive Analysis Framework', description: 'You\'re entering the project management tool market. Design a competitive analysis: identify competitors, compare dimensions, find gaps, and determine positioning.', difficulty: 'easy', category: 'Market Research', interviewCategory: 'MARKET_RESEARCH', estimatedMinutes: 30, keyTopics: ['Competitive analysis', 'Feature matrix', 'Market positioning', 'Blue ocean', 'Differentiation'], interviewerNotes: 'Probe for: identifying direct and indirect competitors, feature comparison matrix, pricing analysis, identifying underserved segments, positioning map (two axes), finding the gap that represents your opportunity.' },
    { slug: 'market-research-tam-sam-som', title: 'TAM/SAM/SOM Market Sizing', description: 'Your startup is building an AI code review tool. Calculate TAM, SAM, and SOM using both top-down and bottom-up approaches. Present to investors.', difficulty: 'medium', category: 'Market Research', interviewCategory: 'MARKET_RESEARCH', estimatedMinutes: 40, keyTopics: ['TAM', 'SAM', 'SOM', 'Top-down', 'Bottom-up', 'Market sizing'], interviewerNotes: 'Probe for: TAM (all code review globally), SAM (addressable with our technology and geography), SOM (realistic capture in 3 years), top-down using industry reports, bottom-up using customer counts × ARPU, sanity checking the two approaches against each other.' },
    { slug: 'market-research-user-segments', title: 'Customer Segmentation Research', description: 'Your product has 20,000 users but you treat them all the same. Design a customer segmentation research project to identify distinct segments and tailor the product experience.', difficulty: 'hard', category: 'Market Research', interviewCategory: 'MARKET_RESEARCH', estimatedMinutes: 45, keyTopics: ['Customer segmentation', 'Behavioral clustering', 'Jobs-to-be-done', 'Persona development', 'Segment-specific roadmap'], interviewerNotes: 'Probe for: behavioral segmentation (usage patterns) not just demographics, clustering analysis on product data, JTBD interviews per segment, validating segments with quantitative survey, building segment-specific onboarding and features, measuring retention by segment.' },
  ];

  // ─── Batch 7: Missing UX & Design categories ────────────────

  const USER_TESTING_QUESTIONS: QuestionData[] = [
    { slug: 'user-testing-moderated', title: 'Planning a Moderated Usability Test', description: 'You\'re redesigning the search experience. Plan a moderated usability test: participant recruitment, task design, think-aloud protocol, and analysis approach.', difficulty: 'easy', category: 'User Testing', interviewCategory: 'USER_TESTING', estimatedMinutes: 30, keyTopics: ['Usability testing', 'Task scenarios', 'Think-aloud', 'Recruitment', 'Analysis'], interviewerNotes: 'Probe for: recruiting 5-8 representative users, writing realistic task scenarios (not leading), think-aloud protocol during tasks, note-taking framework (observations vs interpretations), affinity mapping findings, 5 users catch 85% of issues.' },
    { slug: 'user-testing-remote-unmoderated', title: 'Remote Unmoderated Testing at Scale', description: 'You need to test a new feature with 200+ users before launch. Design a remote unmoderated testing strategy using tools like Maze or UserTesting.', difficulty: 'medium', category: 'User Testing', interviewCategory: 'USER_TESTING', estimatedMinutes: 35, keyTopics: ['Unmoderated testing', 'Task completion rate', 'Heatmaps', 'First-click testing', 'Quantitative usability'], interviewerNotes: 'Probe for: when to use unmoderated (quantitative validation) vs moderated (deep understanding), designing clear tasks without bias, measuring task completion rate and time-on-task, heatmap and click analysis, combining with follow-up surveys for qualitative context.' },
    { slug: 'user-testing-accessibility', title: 'Inclusive User Testing with Assistive Technology Users', description: 'Your product must meet WCAG 2.1 AA. Design a user testing plan that includes users with visual, motor, and cognitive disabilities using assistive technologies.', difficulty: 'hard', category: 'User Testing', interviewCategory: 'USER_TESTING', estimatedMinutes: 45, keyTopics: ['Accessibility testing', 'Screen readers', 'Assistive technology', 'WCAG', 'Inclusive research'], interviewerNotes: 'Probe for: recruiting users with actual disabilities (not simulated), testing with screen readers (NVDA, VoiceOver), keyboard-only navigation testing, cognitive load assessment, compensating participants appropriately, combining automated + manual + user testing for full coverage.' },
  ];

  const INFORMATION_ARCHITECTURE_QUESTIONS: QuestionData[] = [
    { slug: 'ia-card-sorting', title: 'Card Sorting for Navigation Redesign', description: 'Your product\'s navigation has 45 items and users can\'t find features. Design a card sorting study to restructure the information architecture.', difficulty: 'easy', category: 'Information Architecture', interviewCategory: 'INFORMATION_ARCHITECTURE', estimatedMinutes: 30, keyTopics: ['Card sorting', 'Open vs closed sort', 'Dendrogram', 'Navigation structure', 'Mental models'], interviewerNotes: 'Probe for: open sort first (discover user mental models), then closed sort to validate proposed structure, 15-20 participants for statistical patterns, analyzing with dendrogram/similarity matrix, tree testing to validate the resulting structure.' },
    { slug: 'ia-complex-app', title: 'Designing IA for a Complex Enterprise Application', description: 'Design the information architecture for an HR platform with modules: recruiting, onboarding, payroll, performance reviews, learning, and analytics. Consider 5 user roles.', difficulty: 'medium', category: 'Information Architecture', interviewCategory: 'INFORMATION_ARCHITECTURE', estimatedMinutes: 40, keyTopics: ['IA design', 'Role-based navigation', 'Progressive disclosure', 'Cross-module linking', 'Search'], interviewerNotes: 'Probe for: role-based navigation (recruiter sees different top-level than payroll admin), progressive disclosure to reduce cognitive load, cross-module linking (candidate → onboarding → payroll), powerful search as escape hatch, consistent patterns across modules.' },
    { slug: 'ia-scalable-taxonomy', title: 'Building a Scalable Content Taxonomy', description: 'Design a taxonomy for a knowledge base with 5,000+ articles that will grow to 50,000. Include categorization, tagging, faceted search, and governance.', difficulty: 'hard', category: 'Information Architecture', interviewCategory: 'INFORMATION_ARCHITECTURE', estimatedMinutes: 45, keyTopics: ['Taxonomy design', 'Controlled vocabulary', 'Faceted classification', 'Governance', 'Scalability'], interviewerNotes: 'Probe for: hierarchical taxonomy with max 3 levels, faceted classification (topic × product × audience), controlled vocabulary to prevent tag sprawl, governance process for adding new terms, AI-assisted auto-tagging for scale, search analytics to identify gaps.' },
  ];

  const ACCESSIBILITY_DESIGN_QUESTIONS: QuestionData[] = [
    { slug: 'a11y-design-color', title: 'Designing for Color Accessibility', description: 'Your dashboard uses red/green for status indicators. 8% of male users are color blind. Redesign the status system to be accessible without losing information.', difficulty: 'easy', category: 'Accessibility Design', interviewCategory: 'ACCESSIBILITY_DESIGN', estimatedMinutes: 25, keyTopics: ['Color blindness', 'WCAG contrast', 'Redundant coding', 'Pattern usage', 'Accessible palette'], interviewerNotes: 'Probe for: never relying on color alone (add icons, patterns, or text), testing with color blindness simulators, WCAG AA contrast ratio (4.5:1 text, 3:1 UI), providing a high-contrast mode, using semantic color palettes that work for all types of color vision.' },
    { slug: 'a11y-design-forms', title: 'Designing Accessible Forms', description: 'Design an accessible multi-step registration form: labels, error handling, keyboard navigation, screen reader support, and cognitive load management.', difficulty: 'medium', category: 'Accessibility Design', interviewCategory: 'ACCESSIBILITY_DESIGN', estimatedMinutes: 35, keyTopics: ['Accessible forms', 'ARIA labels', 'Error handling', 'Keyboard navigation', 'Focus management'], interviewerNotes: 'Probe for: visible labels (not just placeholders), associating errors with fields via aria-describedby, keyboard tab order, focus management between steps, progress indicator, inline validation with polite aria-live announcements, clear error messages that say what to fix.' },
    { slug: 'a11y-design-system', title: 'Building Accessibility into a Design System', description: 'Your company is building a design system from scratch. Design the accessibility strategy: component requirements, testing integration, and team education.', difficulty: 'hard', category: 'Accessibility Design', interviewCategory: 'ACCESSIBILITY_DESIGN', estimatedMinutes: 45, keyTopics: ['Design system a11y', 'Component contracts', 'Automated testing', 'ARIA patterns', 'Accessibility audit'], interviewerNotes: 'Probe for: each component having an accessibility spec (keyboard, screen reader, focus), WAI-ARIA Authoring Practices as reference, automated testing (axe-core) in CI, manual testing checklist, training designers and developers together, regular accessibility audits.' },
  ];

  const MOTION_DESIGN_QUESTIONS: QuestionData[] = [
    { slug: 'motion-design-principles', title: 'Motion Design Principles for UI', description: 'Explain the 12 principles of animation applied to UI design. Demonstrate with examples: when to use ease-in-out vs spring physics, and when NOT to animate.', difficulty: 'easy', category: 'Motion Design', interviewCategory: 'MOTION_DESIGN', estimatedMinutes: 30, keyTopics: ['Animation principles', 'Easing curves', 'Spring physics', 'Duration guidelines', 'Motion reduction'], interviewerNotes: 'Probe for: purposeful animation (guide attention, show relationships, provide feedback), appropriate duration (100-300ms for micro, 300-500ms for transitions), ease-in-out for entering/leaving, spring for interactive elements, respecting prefers-reduced-motion.' },
    { slug: 'motion-design-page-transitions', title: 'Designing Page Transition Animations', description: 'Design a cohesive page transition system for a mobile app with 5 main screens. Include shared element transitions, loading states, and gesture-driven animations.', difficulty: 'medium', category: 'Motion Design', interviewCategory: 'MOTION_DESIGN', estimatedMinutes: 40, keyTopics: ['Page transitions', 'Shared element', 'Gesture animation', 'Loading states', 'Animation choreography'], interviewerNotes: 'Probe for: shared element transitions for visual continuity, choreographed stagger for list items, skeleton screens over spinners, gesture-driven animations (swipe to dismiss), consistent motion language across the app, performance considerations (60fps, GPU-accelerated properties).' },
    { slug: 'motion-design-system', title: 'Building a Motion Design System', description: 'Design a motion design system for a product suite: define motion tokens (duration, easing, stagger), component-level animations, and documentation for developers.', difficulty: 'hard', category: 'Motion Design', interviewCategory: 'MOTION_DESIGN', estimatedMinutes: 45, keyTopics: ['Motion tokens', 'Animation library', 'Developer handoff', 'Performance budget', 'Reduced motion'], interviewerNotes: 'Probe for: motion tokens as design variables (duration-fast: 100ms, easing-standard: cubic-bezier), component animation specs (enter, exit, state change), developer documentation with code snippets, performance budget for animations, reduced-motion variant for every animation.' },
  ];

  const DESIGN_THINKING_QUESTIONS: QuestionData[] = [
    { slug: 'design-thinking-workshop', title: 'Facilitating a Design Thinking Workshop', description: 'You have 3 hours with 12 stakeholders to solve "how might we reduce customer onboarding time from 2 weeks to 2 days." Plan the workshop activities.', difficulty: 'easy', category: 'Design Thinking', interviewCategory: 'DESIGN_THINKING', estimatedMinutes: 30, keyTopics: ['Design Thinking', 'HMW questions', 'Empathy mapping', 'Ideation', 'Prototyping'], interviewerNotes: 'Probe for: empathize (30 min — share customer journey data, empathy map), define (20 min — HMW statement refinement), ideate (40 min — crazy 8s, dot voting), prototype (60 min — paper prototype or storyboard), test plan (20 min — how to validate with real users).' },
    { slug: 'design-thinking-complex-problem', title: 'Applying Design Thinking to a Systemic Problem', description: 'Hospital emergency department wait times average 4 hours. Apply design thinking to this complex system with multiple stakeholders (patients, nurses, doctors, admin).', difficulty: 'medium', category: 'Design Thinking', interviewCategory: 'DESIGN_THINKING', estimatedMinutes: 40, keyTopics: ['Systems thinking', 'Stakeholder mapping', 'Service blueprint', 'Journey mapping', 'Co-design'], interviewerNotes: 'Probe for: stakeholder mapping (who is affected and how), journey mapping each persona, service blueprint showing frontstage and backstage, identifying systemic bottlenecks not just surface symptoms, co-design with nurses and doctors, ethical considerations.' },
    { slug: 'design-thinking-innovation', title: 'Design Thinking for Disruptive Innovation', description: 'Your company (traditional bank) wants to compete with neobanks targeting Gen Z. Use design thinking to identify opportunities for innovation beyond copying competitors.', difficulty: 'hard', category: 'Design Thinking', interviewCategory: 'DESIGN_THINKING', estimatedMinutes: 50, keyTopics: ['Disruptive innovation', 'Ethnographic research', 'Jobs-to-be-done', 'Blue ocean strategy', 'Rapid experimentation'], interviewerNotes: 'Probe for: ethnographic research with Gen Z (observe, don\'t just ask), JTBD analysis (what job does a bank account do for a 20-year-old?), looking beyond features to experiences and values, leveraging bank\'s strengths (trust, regulation) as differentiators, rapid experimentation with minimum viable experiences.' },
  ];

  const CONTENT_STRATEGY_QUESTIONS: QuestionData[] = [
    { slug: 'content-strategy-ux-writing', title: 'UX Writing and Content Strategy for a Product', description: 'Your product has inconsistent microcopy: buttons say "Submit," "Send," "Go," and "Confirm" interchangeably. Design a content strategy and voice guide.', difficulty: 'easy', category: 'Content Strategy', interviewCategory: 'CONTENT_STRATEGY', estimatedMinutes: 30, keyTopics: ['UX writing', 'Voice and tone', 'Content patterns', 'Microcopy', 'Content audit'], interviewerNotes: 'Probe for: content audit to catalog inconsistencies, defining voice attributes (e.g., clear, friendly, confident), creating a content pattern library (buttons, errors, empty states), specific guidelines (action verbs for buttons, sentence case, no jargon), governance for maintaining consistency.' },
    { slug: 'content-strategy-localization', title: 'Content Strategy for Multi-Language Products', description: 'Your product is expanding from English to 8 languages. Design the content strategy: translation workflow, string management, cultural adaptation, and RTL support.', difficulty: 'medium', category: 'Content Strategy', interviewCategory: 'CONTENT_STRATEGY', estimatedMinutes: 40, keyTopics: ['Localization', 'i18n', 'Translation management', 'Cultural adaptation', 'RTL support'], interviewerNotes: 'Probe for: internationalization (i18n) first (externalize strings, handle plurals/gender), translation management system (Crowdin, Lokalise), professional translation + community review, cultural adaptation (not just translation), RTL layout support, testing with pseudo-localization.' },
    { slug: 'content-strategy-ai-scale', title: 'AI-Assisted Content Strategy at Scale', description: 'Your platform has 10,000 pages of help documentation that is outdated and inconsistent. Design a strategy to audit, restructure, and maintain it using AI assistance.', difficulty: 'hard', category: 'Content Strategy', interviewCategory: 'CONTENT_STRATEGY', estimatedMinutes: 45, keyTopics: ['Content audit', 'AI-assisted writing', 'Content governance', 'Knowledge base architecture', 'Content lifecycle'], interviewerNotes: 'Probe for: automated content audit (find duplicates, outdated pages, broken links), AI-assisted rewriting with human review, restructuring around user tasks not product features, content lifecycle management (create, review, update, archive), measuring content effectiveness (was this helpful?, search analytics).' },
  ];

  const allQuestions = [
    ...EASY_QUESTIONS,
    ...MEDIUM_QUESTIONS,
    ...HARD_QUESTIONS,
    ...PS_EASY_QUESTIONS,
    ...PS_MEDIUM_QUESTIONS,
    ...PS_HARD_QUESTIONS,
    ...DS_EASY_QUESTIONS,
    ...DS_MEDIUM_QUESTIONS,
    ...DS_HARD_QUESTIONS,
    ...DP_EASY_QUESTIONS,
    ...DP_MEDIUM_QUESTIONS,
    ...DP_HARD_QUESTIONS,
    ...DEVOPS_QUESTIONS,
    ...FRONTEND_QUESTIONS,
    ...BACKEND_QUESTIONS,
    ...MOBILE_QUESTIONS,
    ...AI_ML_QUESTIONS,
    ...SECURITY_QUESTIONS,
    ...DATA_ENGINEERING_QUESTIONS,
    ...IOS_QUESTIONS,
    ...ANDROID_QUESTIONS,
    ...MICROSERVICES_QUESTIONS,
    ...TESTING_QUESTIONS,
    ...SCRUM_MASTER_QUESTIONS,
    ...PRODUCT_OWNER_QUESTIONS,
    // Fundamentals
    ...ALGORITHMS_QUESTIONS,
    ...OOP_QUESTIONS,
    ...FUNCTIONAL_PROGRAMMING_QUESTIONS,
    ...CONCURRENCY_QUESTIONS,
    ...DATABASES_FUNDAMENTALS_QUESTIONS,
    ...CLEAN_CODE_QUESTIONS,
    ...SOFTWARE_ENGINEERING_QUESTIONS,
    ...COMPUTER_NETWORKS_QUESTIONS,
    ...CROSS_PLATFORM_QUESTIONS,
    // Web Development
    ...WEB_PERFORMANCE_QUESTIONS,
    ...ACCESSIBILITY_QUESTIONS,
    ...GRAPHQL_QUESTIONS,
    ...TYPESCRIPT_QUESTIONS,
    // Mobile Development
    ...FLUTTER_QUESTIONS,
    ...REACT_NATIVE_QUESTIONS,
    ...MOBILE_ARCHITECTURE_QUESTIONS,
    ...MOBILE_CI_CD_QUESTIONS,
    // Architecture
    ...DISTRIBUTED_SYSTEMS_QUESTIONS,
    ...EVENT_DRIVEN_QUESTIONS,
    ...DDD_QUESTIONS,
    ...API_DESIGN_QUESTIONS,
    ...MESSAGING_SYSTEMS_QUESTIONS,
    ...CACHING_STRATEGIES_QUESTIONS,
    // Data & AI
    ...NLP_QUESTIONS,
    ...MLOPS_QUESTIONS,
    ...GENERATIVE_AI_QUESTIONS,
    // Infrastructure
    ...KUBERNETES_QUESTIONS,
    ...DOCKER_QUESTIONS,
    ...OBSERVABILITY_QUESTIONS,
    ...SRE_QUESTIONS,
    ...TERRAFORM_QUESTIONS,
    // Quality & Testing
    ...CI_CD_QUESTIONS,
    ...TDD_QUESTIONS,
    // Agile & Process
    ...AGILE_COACHING_QUESTIONS,
    ...KANBAN_QUESTIONS,
    ...PROJECT_MANAGEMENT_QUESTIONS,
    // Product Management
    ...UX_RESEARCH_QUESTIONS,
    ...PRODUCT_ANALYTICS_QUESTIONS,
    ...GROWTH_QUESTIONS,
    // Missing Quality & Testing categories
    ...MANUAL_TESTING_QUESTIONS,
    ...AUTOMATION_QUESTIONS,
    ...API_TESTING_QUESTIONS,
    ...PERFORMANCE_TESTING_QUESTIONS,
    ...MOBILE_QA_QUESTIONS,
    ...SECURITY_TESTING_QUESTIONS,
    ...ACCESSIBILITY_TESTING_QUESTIONS,
    ...TEST_MANAGEMENT_QUESTIONS,
    ...DATABASE_TESTING_QUESTIONS,
    // Missing Web Development categories
    ...FULLSTACK_QUESTIONS,
    ...PWA_QUESTIONS,
    ...CSS_ARCHITECTURE_QUESTIONS,
    ...REACT_ECOSYSTEM_QUESTIONS,
    ...REALTIME_WEB_QUESTIONS,
    // Missing Mobile Development categories
    ...MOBILE_PERFORMANCE_QUESTIONS,
    ...AR_VR_QUESTIONS,
    ...KOTLIN_MULTIPLATFORM_QUESTIONS,
    // Missing Architecture categories
    ...CLOUD_ARCHITECTURE_QUESTIONS,
    ...DATABASE_DESIGN_QUESTIONS,
    ...SERVERLESS_QUESTIONS,
    ...SERVICE_MESH_QUESTIONS,
    // Missing Data & AI categories
    ...COMPUTER_VISION_QUESTIONS,
    ...BIG_DATA_QUESTIONS,
    ...DEEP_LEARNING_QUESTIONS,
    ...DATA_SCIENCE_QUESTIONS,
    ...DATA_VISUALIZATION_QUESTIONS,
    ...RECOMMENDER_SYSTEMS_QUESTIONS,
    // Missing Infrastructure categories
    ...CLOUD_PLATFORMS_QUESTIONS,
    ...NETWORKING_QUESTIONS,
    ...LINUX_QUESTIONS,
    // Missing Agile category
    ...LEAN_QUESTIONS,
    // UX & Design
    ...UI_DESIGN_QUESTIONS,
    ...INTERACTION_DESIGN_QUESTIONS,
    ...UX_DESIGN_QUESTIONS,
    ...DESIGN_SYSTEMS_QUESTIONS,
    // Missing Agile & Process
    ...SAFE_QUESTIONS,
    ...SPRINT_PLANNING_QUESTIONS,
    ...RETROSPECTIVES_QUESTIONS,
    ...AGILE_METRICS_QUESTIONS,
    ...RELEASE_MANAGEMENT_QUESTIONS,
    ...STAKEHOLDER_MANAGEMENT_QUESTIONS,
    // Missing Product Management
    ...PRODUCT_STRATEGY_QUESTIONS,
    ...PRODUCT_DISCOVERY_QUESTIONS,
    ...ROADMAPPING_QUESTIONS,
    ...USER_STORY_MAPPING_QUESTIONS,
    ...PRIORITIZATION_QUESTIONS,
    ...AB_TESTING_QUESTIONS,
    ...PRODUCT_LED_GROWTH_QUESTIONS,
    ...MARKET_RESEARCH_QUESTIONS,
    // Missing UX & Design
    ...USER_TESTING_QUESTIONS,
    ...INFORMATION_ARCHITECTURE_QUESTIONS,
    ...ACCESSIBILITY_DESIGN_QUESTIONS,
    ...MOTION_DESIGN_QUESTIONS,
    ...DESIGN_THINKING_QUESTIONS,
    ...CONTENT_STRATEGY_QUESTIONS,
  ];

  for (const question of allQuestions) {
    await prisma.interviewQuestion.upsert({
      where: { slug: question.slug },
      update: {
        title: question.title,
        description: question.description,
        difficulty: question.difficulty,
        category: question.category,
        interviewCategory: question.interviewCategory,
        estimatedMinutes: question.estimatedMinutes,
        keyTopics: question.keyTopics,
        interviewerNotes: question.interviewerNotes,
      },
      create: {
        slug: question.slug,
        title: question.title,
        description: question.description,
        difficulty: question.difficulty,
        category: question.category,
        interviewCategory: question.interviewCategory,
        estimatedMinutes: question.estimatedMinutes,
        keyTopics: question.keyTopics,
        interviewerNotes: question.interviewerNotes,
      },
    });
  }

  console.log(`✅ Seeded ${allQuestions.length} interview questions`);
  console.log(`   System Design — Easy: ${EASY_QUESTIONS.length}, Medium: ${MEDIUM_QUESTIONS.length}, Hard: ${HARD_QUESTIONS.length}`);
  console.log(`   Problem Solving — Easy: ${PS_EASY_QUESTIONS.length}, Medium: ${PS_MEDIUM_QUESTIONS.length}, Hard: ${PS_HARD_QUESTIONS.length}`);
  console.log(`   Data Structures — Easy: ${DS_EASY_QUESTIONS.length}, Medium: ${DS_MEDIUM_QUESTIONS.length}, Hard: ${DS_HARD_QUESTIONS.length}`);
  console.log(`   Design Patterns — Easy: ${DP_EASY_QUESTIONS.length}, Medium: ${DP_MEDIUM_QUESTIONS.length}, Hard: ${DP_HARD_QUESTIONS.length}`);
  console.log(`   DevOps: ${DEVOPS_QUESTIONS.length}`);
  console.log(`   Frontend: ${FRONTEND_QUESTIONS.length}`);
  console.log(`   Backend: ${BACKEND_QUESTIONS.length}`);
  console.log(`   Mobile: ${MOBILE_QUESTIONS.length}`);
  console.log(`   AI/ML: ${AI_ML_QUESTIONS.length}`);
  console.log(`   Security: ${SECURITY_QUESTIONS.length}`);
  console.log(`   Data Engineering: ${DATA_ENGINEERING_QUESTIONS.length}`);
  console.log(`   iOS: ${IOS_QUESTIONS.length}`);
  console.log(`   Android: ${ANDROID_QUESTIONS.length}`);
  console.log(`   Microservices: ${MICROSERVICES_QUESTIONS.length}`);
  console.log(`   Testing & QA: ${TESTING_QUESTIONS.length}`);
  console.log(`   Scrum Master: ${SCRUM_MASTER_QUESTIONS.length}`);
  console.log(`   Product Owner: ${PRODUCT_OWNER_QUESTIONS.length}`);
  console.log(`   Algorithms: ${ALGORITHMS_QUESTIONS.length}, OOP: ${OOP_QUESTIONS.length}, FP: ${FUNCTIONAL_PROGRAMMING_QUESTIONS.length}`);
  console.log(`   Concurrency: ${CONCURRENCY_QUESTIONS.length}, DB Fundamentals: ${DATABASES_FUNDAMENTALS_QUESTIONS.length}, Clean Code: ${CLEAN_CODE_QUESTIONS.length}`);
  console.log(`   Software Engineering: ${SOFTWARE_ENGINEERING_QUESTIONS.length}, Networks: ${COMPUTER_NETWORKS_QUESTIONS.length}, Cross-Platform: ${CROSS_PLATFORM_QUESTIONS.length}`);
  console.log(`   Web Performance: ${WEB_PERFORMANCE_QUESTIONS.length}, Accessibility: ${ACCESSIBILITY_QUESTIONS.length}, GraphQL: ${GRAPHQL_QUESTIONS.length}, TypeScript: ${TYPESCRIPT_QUESTIONS.length}`);
  console.log(`   Flutter: ${FLUTTER_QUESTIONS.length}, React Native: ${REACT_NATIVE_QUESTIONS.length}, Mobile Arch: ${MOBILE_ARCHITECTURE_QUESTIONS.length}, Mobile CI/CD: ${MOBILE_CI_CD_QUESTIONS.length}`);
  console.log(`   Distributed Systems: ${DISTRIBUTED_SYSTEMS_QUESTIONS.length}, Event-Driven: ${EVENT_DRIVEN_QUESTIONS.length}, DDD: ${DDD_QUESTIONS.length}`);
  console.log(`   API Design: ${API_DESIGN_QUESTIONS.length}, Messaging: ${MESSAGING_SYSTEMS_QUESTIONS.length}, Caching: ${CACHING_STRATEGIES_QUESTIONS.length}`);
  console.log(`   NLP: ${NLP_QUESTIONS.length}, MLOps: ${MLOPS_QUESTIONS.length}, Generative AI: ${GENERATIVE_AI_QUESTIONS.length}`);
  console.log(`   Kubernetes: ${KUBERNETES_QUESTIONS.length}, Docker: ${DOCKER_QUESTIONS.length}, Observability: ${OBSERVABILITY_QUESTIONS.length}, SRE: ${SRE_QUESTIONS.length}, Terraform: ${TERRAFORM_QUESTIONS.length}`);
  console.log(`   CI/CD: ${CI_CD_QUESTIONS.length}, TDD: ${TDD_QUESTIONS.length}`);
  console.log(`   Agile Coaching: ${AGILE_COACHING_QUESTIONS.length}, Kanban: ${KANBAN_QUESTIONS.length}, Project Management: ${PROJECT_MANAGEMENT_QUESTIONS.length}`);
  console.log(`   UX Research: ${UX_RESEARCH_QUESTIONS.length}, Product Analytics: ${PRODUCT_ANALYTICS_QUESTIONS.length}, Growth: ${GROWTH_QUESTIONS.length}`);
  console.log(`   Manual Testing: ${MANUAL_TESTING_QUESTIONS.length}, Automation: ${AUTOMATION_QUESTIONS.length}, API Testing: ${API_TESTING_QUESTIONS.length}`);
  console.log(`   Performance Testing: ${PERFORMANCE_TESTING_QUESTIONS.length}, Mobile QA: ${MOBILE_QA_QUESTIONS.length}, Security Testing: ${SECURITY_TESTING_QUESTIONS.length}`);
  console.log(`   Accessibility Testing: ${ACCESSIBILITY_TESTING_QUESTIONS.length}, Test Management: ${TEST_MANAGEMENT_QUESTIONS.length}, Database Testing: ${DATABASE_TESTING_QUESTIONS.length}`);
  console.log(`   Fullstack: ${FULLSTACK_QUESTIONS.length}, PWA: ${PWA_QUESTIONS.length}, CSS Architecture: ${CSS_ARCHITECTURE_QUESTIONS.length}`);
  console.log(`   React Ecosystem: ${REACT_ECOSYSTEM_QUESTIONS.length}, Realtime Web: ${REALTIME_WEB_QUESTIONS.length}`);
  console.log(`   Mobile Performance: ${MOBILE_PERFORMANCE_QUESTIONS.length}, AR/VR: ${AR_VR_QUESTIONS.length}, Kotlin Multiplatform: ${KOTLIN_MULTIPLATFORM_QUESTIONS.length}`);
  console.log(`   Cloud Architecture: ${CLOUD_ARCHITECTURE_QUESTIONS.length}, Database Design: ${DATABASE_DESIGN_QUESTIONS.length}, Serverless: ${SERVERLESS_QUESTIONS.length}, Service Mesh: ${SERVICE_MESH_QUESTIONS.length}`);
  console.log(`   Computer Vision: ${COMPUTER_VISION_QUESTIONS.length}, Big Data: ${BIG_DATA_QUESTIONS.length}, Deep Learning: ${DEEP_LEARNING_QUESTIONS.length}`);
  console.log(`   Data Science: ${DATA_SCIENCE_QUESTIONS.length}, Data Visualization: ${DATA_VISUALIZATION_QUESTIONS.length}, Recommender Systems: ${RECOMMENDER_SYSTEMS_QUESTIONS.length}`);
  console.log(`   Cloud Platforms: ${CLOUD_PLATFORMS_QUESTIONS.length}, Networking: ${NETWORKING_QUESTIONS.length}, Linux: ${LINUX_QUESTIONS.length}`);
  console.log(`   Lean: ${LEAN_QUESTIONS.length}`);
  console.log(`   UI Design: ${UI_DESIGN_QUESTIONS.length}, Interaction Design: ${INTERACTION_DESIGN_QUESTIONS.length}, UX Design: ${UX_DESIGN_QUESTIONS.length}, Design Systems: ${DESIGN_SYSTEMS_QUESTIONS.length}`);
  console.log(`   SAFe: ${SAFE_QUESTIONS.length}, Sprint Planning: ${SPRINT_PLANNING_QUESTIONS.length}, Retros: ${RETROSPECTIVES_QUESTIONS.length}, Agile Metrics: ${AGILE_METRICS_QUESTIONS.length}`);
  console.log(`   Release Mgmt: ${RELEASE_MANAGEMENT_QUESTIONS.length}, Stakeholder Mgmt: ${STAKEHOLDER_MANAGEMENT_QUESTIONS.length}`);
  console.log(`   Product Strategy: ${PRODUCT_STRATEGY_QUESTIONS.length}, Product Discovery: ${PRODUCT_DISCOVERY_QUESTIONS.length}, Roadmapping: ${ROADMAPPING_QUESTIONS.length}`);
  console.log(`   User Story Mapping: ${USER_STORY_MAPPING_QUESTIONS.length}, Prioritization: ${PRIORITIZATION_QUESTIONS.length}, A/B Testing: ${AB_TESTING_QUESTIONS.length}`);
  console.log(`   PLG: ${PRODUCT_LED_GROWTH_QUESTIONS.length}, Market Research: ${MARKET_RESEARCH_QUESTIONS.length}`);
  console.log(`   User Testing: ${USER_TESTING_QUESTIONS.length}, IA: ${INFORMATION_ARCHITECTURE_QUESTIONS.length}, A11y Design: ${ACCESSIBILITY_DESIGN_QUESTIONS.length}`);
  console.log(`   Motion Design: ${MOTION_DESIGN_QUESTIONS.length}, Design Thinking: ${DESIGN_THINKING_QUESTIONS.length}, Content Strategy: ${CONTENT_STRATEGY_QUESTIONS.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
