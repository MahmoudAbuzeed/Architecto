# Dev.to Article

**URL:** https://dev.to/new
**Tags:** systemdesign, webdev, ai, interview
**Cover image:** Use a screenshot of the architecture diagram output

---

**Title:** I Asked AI to Design Netflix — Here's the Full Architecture It Generated

**Body:**

You know that moment in a system design interview when the interviewer says "Design Netflix" and your brain just... leaves?

Yeah. I lived that. Multiple times.

So I built an AI tool that generates full system architectures from plain English descriptions. And then it kinda spiraled into a whole learning platform. Let me show you what happened when I asked it to design Netflix.

## The Prompt

I typed: **"Design a video streaming platform like Netflix that handles 200M subscribers and 1B hours of video watched per month"**

## What Came Back (in about 15 seconds)

### Architecture Diagram

A full Mermaid diagram showing:

- Client apps (web, mobile, smart TV) hitting a CDN
- API Gateway with rate limiting and auth
- Microservices: User Service, Content Service, Recommendation Engine, Billing
- Video processing pipeline (upload → transcode → CDN distribution)
- Event-driven analytics (Kafka → Spark → data warehouse)
- Multi-region deployment with DNS-based routing

### Database Schema

```sql
Users (id, email, plan_id, region, created_at)
Content (id, title, genres[], duration, upload_status, cdn_urls[])
WatchHistory (user_id, content_id, progress_seconds, last_watched)
Subscriptions (id, user_id, plan, status, billing_cycle)
Recommendations (user_id, content_id, score, algorithm_version)
```

### API Contracts

```
POST   /api/auth/login
GET    /api/content/:id
POST   /api/content/:id/stream    → returns CDN-signed URL
GET    /api/recommendations       → personalized feed
POST   /api/watch-progress        → async, fire-and-forget
```

### The Good Stuff — Scaling Notes

This is where it gets interesting. The AI flagged:

- **CDN is king** — 95%+ of bandwidth is video delivery. Multi-CDN strategy with fallback. Pre-position popular content at edge locations.
- **Adaptive bitrate streaming** — HLS/DASH with multiple quality levels. Client picks based on bandwidth.
- **Recommendation engine** — hybrid collaborative + content-based filtering. Precompute recommendations offline, serve from cache.
- **Video transcoding** — async pipeline. Each upload generates 10+ quality variants. This is the most expensive compute operation.
- **Watch progress** — eventual consistency is fine. Async writes via message queue to avoid blocking the streaming path.

### Tradeoffs It Caught

- Push vs pull for recommendations (push is faster but stale, pull is fresh but slower)
- Single global DB vs regional DBs (latency vs consistency)
- Pre-transcode everything vs transcode-on-demand (storage cost vs compute cost)
- Microservices vs modular monolith at early stage (complexity vs scalability)

## But Wait, There's More (I Couldn't Stop Building)

What started as a diagram generator turned into a full platform:

**Learning mode** — 111 topics from basic networking to advanced distributed systems. The AI tutors you at your level. If you already know caching, it jumps to cache invalidation strategies. Plus quizzes, coding challenges, and yes... XP and achievements. I'm sorry. I can't help myself.

**Mock interviews** — pick a role (24 options), pick your level (junior to lead), and the AI runs you through a complete system design interview. Then it scores you. The senior-level interviews are genuinely stressful. Mission accomplished.

**Gallery** — browse what other people have designed, fork their work, leave comments. Like GitHub but for architecture diagrams.

## Try It

It's free, no credit card: [archeticto.com](https://www.archeticto.com)

I've been building this solo for 6 months. 50+ database models. 25 backend modules. A learning module that somehow grew to 17,000 lines of code.

If you try it, throw any system at it — I'm curious what designs people generate. Drop them in the comments, I'd love to see what you come up with.

---

*Also if anyone wants to hear about the Prisma migration nightmares I went through building this (P3009 errors, enum casts, 28 migrations in 5 weeks), that's a whole other article.*
