# Dev.to Article

**URL:** https://dev.to/new
**Tags:** systemdesign, webdev, ai, interview
**Cover image:** Screenshot of a walkthrough mid-play — partially drawn diagram with voice waveform

---

**Title:** I Built an AI That Narrates System Design Lessons While Drawing the Diagram Live (In 30+ Languages)

**Body:**

You know that moment when you're "learning system design" and you're on your fifth Medium article that starts with "First, let's understand what scalability means..."

Yeah. That's the loop I built a tool to break.

Architecto is the full platform, but the feature I want to show you today is the one I didn't plan and ended up being the best thing in it: **narrated walkthroughs**.

## How they work

You pick a topic. Let's say "consistent hashing."

You hit play.

A voice starts narrating: "You have five servers, a bunch of cache keys, and you need to decide which server handles which key..." And as it speaks, a diagram starts drawing itself on screen. Circles appear for nodes. Keys get placed on a hash ring. When the narrator introduces a concept, a new component materializes at exactly the moment it's being explained.

It's a 3-minute lecture with a whiteboard drawing itself in real-time. No scrubbing a 45-minute video. No "First, let's understand what hashing is" preamble. Just the actual topic, explained in the order an engineer would actually think about it.

And — this is the part I keep going back to — it works in **30+ languages** with natural-sounding voices (Google Cloud Chirp3-HD). English, Arabic (all major dialects), Hindi, Spanish, French, Portuguese, German, Chinese, and more. Not translated subtitles. Native voice narration.

Learning distributed systems in your native tongue is a different experience entirely. For non-English devs this has been the thing people keep messaging me about.

## The Netflix Demo

The other thing you can do — describe any system in plain English and watch it get generated. I gave it:

**"Design a video streaming platform like Netflix that handles 200M subscribers and 1B hours of video watched per month"**

In about 15 seconds it returned:

### Architecture Diagram

A full Mermaid diagram:
- Client apps (web, mobile, smart TV) hitting a multi-CDN
- API Gateway with rate limiting and auth
- Microservices: User, Content, Recommendations, Billing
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
POST   /api/content/:id/stream    → CDN-signed URL
GET    /api/recommendations       → personalized feed
POST   /api/watch-progress        → async, fire-and-forget
```

### Scaling Notes

- **CDN is king** — 95%+ of bandwidth is video. Multi-CDN with fallback. Pre-position popular content.
- **Adaptive bitrate streaming** — HLS/DASH with multiple quality levels.
- **Recommendation engine** — hybrid collaborative + content-based. Precompute offline, serve from cache.
- **Video transcoding** — async pipeline. 10+ quality variants per upload. Most expensive compute.
- **Watch progress** — eventual consistency is fine. Async writes via queue to avoid blocking streaming.

### Tradeoffs

- Push vs pull for recommendations
- Single global DB vs regional DBs
- Pre-transcode everything vs transcode-on-demand
- Microservices vs modular monolith at early stage

This part is useful — but what you *really* want when you're learning is to understand *why* each of those choices was made. That's what the walkthroughs do.

## What else is in it

**Mock interviews** — 24 roles × 6 seniority levels. Full multi-phase format with scoring. Company-specific question packs for FAANG, startups, etc. Senior-level ones are intentionally brutal.

**Learning calendar** — scheduled topics + reminders. Kills the "I'll start Monday" trap.

**Career path mapping** — few clicks, clear roadmap.

**MCP server + CLI** — use Architecto as a Claude Desktop skill or from your terminal. Device-flow auth.

**Gallery** — browse and fork designs from the community.

## Stack

- Frontend: React 19 + Vite 7 + TailwindCSS 4 + Zustand
- Backend: NestJS 11 + Prisma 5 + PostgreSQL 16
- AI reasoning: Anthropic Claude API
- Voice: Google Cloud Chirp3-HD TTS
- Diagrams: Mermaid + React Flow + Excalidraw + Monaco
- Auth: JWT (RS256) + Google OAuth + CLI device flow
- Payments: Lemon Squeezy
- ~25 backend modules, 50+ Prisma models

The learn module alone grew to 87 files. I may have over-scoped slightly.

## Try It

Free, no credit card: [archeticto.com](https://www.archeticto.com)

Built solo over 6 months. If you try it, play a walkthrough in your native language if English isn't your first — I want to hear if the voice lands right. Drop the system you'd like to design in the comments, I'm curious what people throw at it.

---

*Also if anyone wants the Prisma migration nightmares I went through (P3009 errors, enum casts, 28 migrations in 5 weeks), that's a whole other article.*
