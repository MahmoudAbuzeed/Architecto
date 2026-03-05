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
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
