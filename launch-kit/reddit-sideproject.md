# Reddit — r/SideProject

**Subreddit:** https://www.reddit.com/r/SideProject/
**Flair:** Use "Made This" or "Show off" flair

---

**Title:** I kept failing system design interviews, so I built an AI that narrates 100+ topics while drawing the diagram live

**Body:**

So here's the story — I was prepping for system design interviews and realized something annoying: every resource is passive. You read DDIA. You watch YouTube. You stare at static diagrams. Nothing actually simulates "design Twitter in 45 minutes" pressure, and nothing teaches the *thinking* behind a design — just the artifact.

I thought "what if AI could be both your tutor AND your interviewer, and actually *show* you how a system comes together?"

That turned into Architecto. Classic side project scope creep, so bear with me.

**The feature I'm most proud of: narrated walkthroughs.**

You pick any of 100+ topics. Hit play. A voice starts explaining the design decisions while the architecture diagram builds itself on screen, step by step. It's a 3-minute mini-lecture with a whiteboard drawing itself. And it works in 30+ languages — English, Arabic (every dialect), Hindi, Spanish, French, Portuguese, Chinese, more. Real voices (Google Cloud Chirp3-HD), not robot TTS.

**Everything else:**

**Mock interviews** — pick a role (backend, frontend, devops, data, PM... 24 options), pick your seniority level, and the AI runs a full system design interview. Requirements → high-level → deep dives → scaling. Then it scores you and tells you exactly where you messed up. Humbling at senior+ levels. Company-specific question packs for FAANG etc.

**Architecture generator** — type "design a chat app like WhatsApp" and get full Mermaid diagrams, DB schemas, API contracts, scaling notes, tradeoff analysis. Public gallery where you can see what others built and fork their designs.

**Learning calendar** — scheduled topics + reminders so you actually build the habit instead of "I'll start Monday."

**MCP server + CLI** — use Architecto from Claude Desktop or your terminal. For the terminal devs.

**Learn track** — 100+ topics with adaptive AI tutoring, quizzes, coding challenges, and gamification (XP, streaks, achievements — I cannot build anything without this, apparently).

**Stack for the curious:**
React 19, Vite, Tailwind, NestJS, Prisma, PostgreSQL, Claude AI (reasoning), Google Cloud TTS (voice), Mermaid, React Flow, Excalidraw, Monaco Editor

Free, no credit card: https://www.archeticto.com

This started as "I need to pass interviews" and turned into a 17k-line learning module. Send help. And also feedback — especially on the walkthroughs in non-English languages, I want to know if they actually feel native.
