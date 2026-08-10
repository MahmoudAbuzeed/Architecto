# Indie Hackers — thesis + journey post

- **Where:** https://www.indiehackers.com/new-post (also add the product at https://www.indiehackers.com/products)
- **When:** any weekday, morning ET
- **Spice:** 🌶️🌶️ mistakes-with-punchlines
- **Status:** [ ] not posted

---

## Title

I'm betting the next scarce skill isn't prompting — it's knowing when the AI is wrong

## Body

Everyone's building tools that let AI do the work. I built the opposite: a tool that trains engineers to *check* AI's work.

**The thesis:** AI writes code, plans sprints, sketches architectures. It's genuinely good — and confidently wrong maybe 1 time in 10. In a world like that, the valuable engineer isn't the fastest prompter; it's the one whose fundamentals are strong enough to say "no, that design won't survive real traffic, and here's why." That's system design judgment, and almost nobody teaches it well — it's locked in dense books and dry video courses.

**So I built Architecto** (https://archeticto.com): an AI teacher that explains system design while drawing on a whiteboard in real time — diagrams appear stroke by stroke as each concept lands — then quizzes you and challenges you to design systems yourself and defend your choices. There's a catalog of a few hundred topics, but the feature I'm proudest of: **search for a topic that doesn't exist and it generates the full lesson on the spot** — the catalog is effectively infinite. Same idea one level up: tell it your current role and target role and it generates a full **career-path roadmap**, creating whatever lessons are missing. Free Learn tier with a daily cap (first custom topic and first career path are free); paid tier for unlimited generation, full design mode, interview prep, and voice narration.

Yes, an AI tool that trains you to challenge AI. That irony is the product: sparring partner, not oracle.

**Things I learned the expensive way:**

- Launched a free AI tier with no daily cap. My API bill learned about it before I did.
- Discovered CloudFront kills any connection idle longer than 60 seconds. Discovered this in production, obviously. Rule I now live by: any AI endpoint slower than ~60s must stream.
- Rebuilt pricing twice. The first version was priced for a country I wasn't marketing to. Don't ask.
- Added a monthly budget circuit-breaker for the free tier, because "going viral" and "going bankrupt" are the same traffic graph.

**Stack:** NestJS + Postgres + Prisma on AWS, React 19 + Vite, SSE streaming everywhere, an LLM API with aggressive prompt caching (long-TTL caching is the single biggest reason a free tier is viable), tiered models — a lighter model for the free tier, a stronger one for paid.

Just soft-launched. Happy to share cost numbers, the caching setup, or anything else — AMA.

---

## Notes

- IH loves concrete numbers. If comfortable, add real figures (monthly API cost, cache hit rate, signups) — they multiply engagement.
- Post follow-up milestone updates ("first 100 users", "first paying customer") as separate posts later.
