# Reddit — r/SideProject

**Subreddit:** https://www.reddit.com/r/SideProject/
**Flair:** Use "Made This" or "Show off" flair

---

**Title:** I kept failing system design interviews so I built an AI that teaches you and roasts your designs

**Body:**

So here's the story — I was prepping for system design interviews and realized something annoying: there's genuinely no good way to practice. You can read DDIA, watch YouTube, stare at diagrams... but nothing simulates the "okay design Twitter in 45 minutes" pressure.

I thought "what if AI could just... be your tutor AND your interviewer?"

That turned into Architecto, which is now way bigger than my original plan (classic side project scope creep).

**What it actually does:**

**Learning mode** — 111 topics. Distributed systems, databases, caching, message queues, load balancing, all that. But it's not a course you passively watch. The AI adapts to your level, gives you quizzes, coding challenges, and yes I added XP and achievements because I have no self-control.

**Mock interviews** — Pick a role (backend, frontend, devops, data, PM... 24 options), pick your seniority level, and the AI runs you through a full system design interview. Requirements gathering, high-level design, deep dives, scaling. Then it scores you and tells you exactly where you messed up. It's humbling.

**Architecture generator** — Type "design a chat app like WhatsApp" and get full Mermaid diagrams, DB schemas, API contracts, scaling notes, and tradeoff analysis. There's a public gallery where you can see what others built and fork their designs.

**Stack for the curious:**
React 19, Vite, Tailwind, NestJS, Prisma, PostgreSQL, Claude AI, Mermaid, React Flow, Excalidraw, Monaco Editor

Free to use (no credit card nonsense): https://www.archeticto.com

This started as a "I need to pass interviews" project and turned into a 17k-line learning module. Send help.
