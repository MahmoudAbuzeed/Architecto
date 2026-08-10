# r/SideProject — builder story post

- **Where:** https://www.reddit.com/r/SideProject/submit
- **When:** Tuesday–Thursday, 8–11am ET (3–6pm Egypt)
- **Spice:** 🌶️🌶️ self-deprecating builder humor
- **Status:** [ ] not posted

---

## Title

My AI writes better code than me, so I built a tool to make sure I can at least tell when it's wrong

## Body

Solo dev here. I've spent the last months building **Architecto** (https://archeticto.com) and just opened it up — would love honest feedback (read: roast it).

**The itch I was scratching:** AI now writes a lot of our code, and honestly it's good at it. But I kept noticing that when AI suggests an *architecture* — a queue here, a cache there — it's confidently wrong just often enough to hurt you. Usually at 2am. The engineers who catch that are the ones with solid system design fundamentals, and most of us "learned" those from a 600-page book we own but haven't finished (you know the one).

**What it does:** You search for any topic (load balancing, sharding, CAP, message queues… there are a few hundred) and an AI teacher explains it while *actually drawing the diagram in front of you* — hand-drawn style, stroke by stroke, like a whiteboard session with a patient senior engineer. And here's my favorite part: **if the topic you searched for doesn't exist, it generates the full lesson on the spot.** Searched "backpressure in event-driven systems"? Not in the catalog — now it is, custom-built for you in seconds. A course has a syllabus; this has whatever you're curious about. There's also a career-path mode: tell it "I'm a mid-level backend dev, I want staff engineer" and it generates your whole roadmap — creating any lessons that don't exist yet. Then it quizzes you and throws design challenges at you. There's also a Design mode where you describe a system and it produces the architecture diagram, DB schema, API contracts and tradeoffs — and you're encouraged to argue with it.

Yes, I see the irony of using AI to teach people not to blindly trust AI. My framing: it's a sparring partner, not an oracle. When it makes a mistake and you catch it — congratulations, you just did the exercise.

**Stack, for the curious:** NestJS + Postgres + React 19, an LLM API with aggressive prompt caching so the free tier doesn't bankrupt me, Mermaid for the hand-drawn diagrams, SSE streaming everywhere (CloudFront's 60-second idle timeout taught me that one in production).

Learn mode is **free** (with a daily cap — I learned about uncapped free tiers the expensive way). Roast the landing page, the idea, the pricing, whatever. I'd rather hear it now.

---

## Notes

- Attach a short screen recording or GIF of the whiteboard drawing itself — that's the wow moment.
- Reply to every comment same-day. If someone finds a bug, thank them publicly and fix it fast — r/SideProject loves a responsive builder.
