# Reddit — r/webdev

**Subreddit:** https://www.reddit.com/r/webdev/
**Flair:** "Showoff Saturday" (post on Saturday) or general

---

**Title:** 6 months solo, 25 backend modules, 50+ DB models, a CLI, an MCP server, and AI that narrates system design lessons in 30+ languages

**Body:**

I think I have a scope creep problem.

What started as "I'll build a little AI tool to help me prep for system design interviews" turned into Architecto — a full AI platform for learning system design, running mock interviews, and generating architecture diagrams. Plus a CLI. And an MCP server. And voice narration in 30+ languages. I don't know what happened.

But honestly I'm posting here because the technical journey was something else and I think you guys would appreciate it.

**The stack:**

Frontend — React 19, Vite 7, TailwindCSS 4, Zustand. Mermaid.js for architecture diagrams, React Flow for interactive graphs, Monaco Editor for code challenges, Excalidraw for whiteboarding. SSE streaming for real-time AI responses.

Backend — NestJS 11 with ~25 modules. Prisma 5.22 with PostgreSQL 16 and 50+ models. JWT (RS256) + Google OAuth + a CLI device flow. Rate limiting per endpoint tier. Claude API for reasoning, Google Cloud Chirp3-HD for voice.

The learn module alone is 87 files / 17k lines of code. I may need an intervention.

**What it does:**

- **Narrated walkthroughs** — 100+ system design topics. Hit play, watch the architecture diagram build itself on screen while an AI voice narrates each design decision. In 30+ languages with natural voices (Arabic, Hindi, Chinese, Spanish, etc.). This is the feature I'm most proud of.
- **AI architect** — type "design Netflix" → get full Mermaid diagrams, DB schemas, API contracts, scaling analysis.
- **Mock interviews** — 24 roles × 6 seniority levels with scoring. Company-specific question packs.
- **MCP server** — use Architecto as a Claude Desktop skill.
- **CLI** — because of course.
- **Learning calendar** — scheduled topics + reminders.
- **Public gallery** — share and fork designs.
- Gamification because I physically cannot build something without adding XP.

Free: https://www.archeticto.com

The Prisma migration history is 28 migrations and includes some P3009 enum-cast horror stories. If anyone wants to hear about that trauma, I'm happy to share.
