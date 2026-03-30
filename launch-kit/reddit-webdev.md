# Reddit — r/webdev

**Subreddit:** https://www.reddit.com/r/webdev/
**Flair:** "Showoff Saturday" (post on Saturday) or general

---

**Title:** 6 months, 25 modules, 50+ DB models, 17k lines in one module alone — here's my side project

**Body:**

I think I have a scope creep problem.

What started as "I'll build a little AI tool to help me prep for system design interviews" turned into... this. Architecto is an AI platform for learning system design, running mock interviews, and generating architecture diagrams.

But honestly I'm posting here because the technical journey was something else and I think you guys would appreciate it.

**The stack:**

Frontend — React 19, Vite 7, TailwindCSS 4, Zustand. Using Mermaid.js for architecture diagrams, React Flow for interactive graphs, Monaco Editor for code challenges, and Excalidraw for whiteboarding. SSE streaming for real-time AI responses.

Backend — NestJS 11 with ~25 modules. Prisma 5.22 with PostgreSQL 16 and 50+ models. JWT auth + Google OAuth + a CLI device flow (yes there's a CLI too). Rate limiting per endpoint tier.

The learn module alone is 87 files and 17k lines of code. I may need an intervention.

**What it does (the short version):**
- AI tutor across 121 system design topics that adapts to your level
- Mock interviews for 24 roles with scoring (it doesn't go easy on you)
- Type "design Netflix" → get full architecture diagrams, DB schemas, API contracts
- Public gallery where people share and fork designs
- Gamification because I physically cannot build something without adding XP

Free at https://www.archeticto.com

The Prisma migration history is 28 migrations and includes some P3009 enum-cast horror stories. If anyone wants to hear about that trauma, I'm happy to share.
