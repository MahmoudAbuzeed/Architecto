# Dev.to Blog Post

---

## Title

I Built an AI That Narrates System Design Lessons — In 30+ Languages

## Tags

systemdesign, webdev, ai, career

## Cover Image

Screenshot of a walkthrough mid-play — diagram partially drawn, voice waveform visible.

---

## Post Body

I got tired of the same loop: Google "design a chat app," open 23 tabs, read 3 articles that say the same thing, watch a 45-minute video for 2 minutes of real content, close everything, remember nothing.

So I built **Architecto** — and the feature I'm most excited about isn't the AI diagram generator or the mock interviews. It's the **narrated walkthroughs**.

### How they work

You pick a topic — say, "consistent hashing." You hit play.

A voice starts narrating: "You have a web app with five servers and you need to decide which one handles each request..." And as it speaks, a diagram starts building on screen. Boxes appear. Arrows connect. Data flows. When the narrator introduces a new concept, a new component materializes exactly when it's being explained.

It's like a 3-minute lecture with a whiteboard drawing itself in real-time. No scrubbing through a video to find the part that actually matters.

And it works in **30+ languages** — English, Arabic (all dialects), Hindi, Spanish, French, Portuguese, German, Chinese, and more — with natural-sounding voices (Google Cloud Chirp3-HD), not robot text-to-speech.

For non-English devs this is a big deal. Learning distributed systems in your native language instead of translating every sentence in your head? Different experience entirely.

### What else is in the box

→ **AI architect** — describe any system in plain English → Mermaid diagrams, DB schema, API contracts, scaling strategy, tradeoff analysis. "Design Netflix" → full architecture in ~15 seconds.

→ **Mock system design interviews** — 24 roles × 6 seniority levels. Full multi-phase format. Scored. Company-specific question packs.

→ **Adaptive learn track** — 100+ topics with quizzes and coding challenges. Learning calendar + scheduled reminders so you actually stick with it.

→ **Career path mapping** — tell it your level and target, get a roadmap.

→ **MCP server + CLI** — use Architecto as a Claude Desktop skill, or call it from your terminal. For devs who live in their IDE.

→ **Gallery** — browse and fork other people's designs.

### Why not just ChatGPT?

ChatGPT describes architecture. Architecto *draws* it, narrates it, quizzes you on it, and runs the interview. Different jobs.

### The Tech Stack

- Backend: NestJS 11 + Prisma 5 + PostgreSQL 16
- Frontend: React 19 + Vite 7 + TailwindCSS 4 + Zustand
- AI reasoning: Anthropic Claude API
- Voice: Google Cloud Chirp3-HD TTS
- Diagrams: Mermaid + React Flow + Excalidraw + Monaco
- Auth: JWT (RS256) + Google OAuth + CLI device flow
- Integrations: MCP server

~25 backend modules, 50+ Prisma models. The learn module alone grew to 87 files. I may have over-scoped.

### Try It

https://www.archeticto.com

Free tier, no credit card. Built solo over 6 months. Every feature exists because I needed it and couldn't find it anywhere.

If you try it, please throw it at the weirdest system you can think of and tell me what breaks. Honest feedback beats polite feedback every time.

---

## Dev.to Posting Tips

- Post on Tuesday or Wednesday morning
- Engage with every comment in the first 24 hours
- Share the Dev.to link on LinkedIn with a quote from the article
- Embed a short clip of a walkthrough playing (with audio) as the first media asset
