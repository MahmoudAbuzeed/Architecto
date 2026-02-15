import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface QuestionData {
  slug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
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
    estimatedMinutes: 50,
    keyTopics: ['Order matching', 'Wallet security', 'Trading engine', 'Liquidity', 'Compliance'],
    interviewerNotes:
      'Probe for: order matching engine, hot/cold wallet architecture, trading pairs, liquidity management, KYC/AML compliance, withdrawal limits, security measures.',
  },
];

async function main() {
  console.log('🌱 Seeding interview questions...');

  const allQuestions = [...EASY_QUESTIONS, ...MEDIUM_QUESTIONS, ...HARD_QUESTIONS];

  for (const question of allQuestions) {
    await prisma.interviewQuestion.upsert({
      where: { slug: question.slug },
      update: {
        title: question.title,
        description: question.description,
        difficulty: question.difficulty,
        category: question.category,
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
        estimatedMinutes: question.estimatedMinutes,
        keyTopics: question.keyTopics,
        interviewerNotes: question.interviewerNotes,
      },
    });
  }

  console.log(`✅ Seeded ${allQuestions.length} interview questions`);
  console.log(`   - Easy: ${EASY_QUESTIONS.length}`);
  console.log(`   - Medium: ${MEDIUM_QUESTIONS.length}`);
  console.log(`   - Hard: ${HARD_QUESTIONS.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
