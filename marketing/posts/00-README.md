# Architecto Soft-Launch Kit

> ⚠️ **DEPRECATED as marketing plan (2026-08-12).** The posting calendar below
> required daily community engagement and is paused. The current strategy —
> programmatic SEO topic pages, the referral program, one-time directory
> submissions, and attribution — lives in [`../STRATEGY.md`](../STRATEGY.md).
> This kit stays as a copy bank: `08-directory-blurbs.md` is still actively
> used, and the posts can be adapted for any one-off channel push.

Global English soft launch. Lead hook: **free Learn mode** wrapped in a **builder story**, connected by the core narrative:

> AI writes code, plans, even designs systems now — and it's confidently wrong just often enough to be dangerous. The engineers who thrive aren't the best prompters; they're the ones with the judgment to challenge the AI. Architecto trains that judgment.

**Hard rule:** never name specific AI models or providers in any public post. Say "AI", "the model", or "an LLM API".

**Second hook (woven into all posts):** instant topic generation — search any topic, and if it's not in the catalog the lesson is generated on the spot. "Courses have a table of contents; Architecto has a search bar." ⚠️ Copy caution: free users get **one** free custom-topic generation (then it's paid) — say "your first custom topic is free," never "generate unlimited topics free."

**Third hook — AI Career Path:** tell it where you are and where you want to be (including IC → management transitions) and it builds a personalized roadmap of topics — reusing catalog lessons where they exist and generating the missing ones. Together with the search bar: "Not a course. A curriculum built for you." ⚠️ Same caution: **one** free career path on the free tier — "your first career path is free."

---

## Posting calendar (5 weeks)

| Week | Post | Where | When (ET / Egypt) |
|------|------|-------|-------------------|
| 1 | [08-directory-blurbs.md](08-directory-blurbs.md) — submit to 8+ directories | links in file | any day |
| 1 | [06-x-thread.md](06-x-thread.md) — first thread, start #buildinpublic cadence | x.com | weekday 9am ET / 4pm EG |
| 1 | [05-linkedin.md](05-linkedin.md) | linkedin.com | Tue–Thu 8–10am ET / 3–5pm EG |
| 2 | [01-reddit-sideproject.md](01-reddit-sideproject.md) | reddit.com/r/SideProject | Tue–Thu 8–11am ET / 3–6pm EG |
| 2 | [02-indiehackers.md](02-indiehackers.md) | indiehackers.com | any weekday morning ET |
| 3 | [04-reddit-leetcode.md](04-reddit-leetcode.md) | reddit.com/r/leetcode | Sun–Mon evening ET |
| 3 | [07-devto-article.md](07-devto-article.md) | dev.to | Mon–Wed morning ET |
| 4 | [03-hackernews-show-hn.md](03-hackernews-show-hn.md) | news.ycombinator.com | Tue–Thu 8–10am ET / 3–5pm EG |
| 5 | Product Hunt launch (reuse directory blurbs + best screenshots) | producthunt.com | Tue–Thu, 12:01am PT |

Sequencing logic: small friendly channels first (feedback + fixes), then the one-shot cards (HN, PH) once the funnel is proven.

---

## Tone & spice guide per platform

| Platform | Spice | Voice |
|----------|-------|-------|
| X/Twitter | 🌶️🌶️🌶️ | Punchy, self-deprecating, hooks first |
| Reddit | 🌶️🌶️ | Honest builder, "roast me", zero marketing language |
| Indie Hackers | 🌶️🌶️ | Numbers, journey, mistakes with punchlines |
| LinkedIn | 🌶️ | Professional outcome framing, ONE wry line max |
| Hacker News | dry only | Humble, technical, transparent; never argue in comments |
| Directories | none | Crisp and polished |

Universal rules:
- First person. Never "revolutionary / game-changing". No emoji walls.
- Lead with the problem, not the product. Admit limitations openly.
- End asking for **feedback**, not signups.
- Your built-in running gag: the product's thesis is "AI is sometimes wrong" — so every AI mistake in the product proves the point. "Found a wrong diagram? Congrats, you just did the exercise."

---

## The one rule above all

**Reply to every single comment within a few hours.** On Reddit and HN, the comment thread IS the marketing, not the post. Block time the day you post.

---

## Comment-reply cheat sheet

**"Why would I trust an AI to teach me not to trust AI?"**
> Fair — that irony is real and I designed around it. Architecto is built as a sparring partner, not an oracle: it makes you defend choices, throws counterexamples, and quizzes you. The goal is that *you* get sharper, not more dependent. And when it does make a mistake, catching it is literally the exercise.

**"How accurate is the AI? What if it teaches something wrong?"**
> The teaching content is anchored to curated topic configs I wrote/reviewed, not free-form generation — the AI explains and draws within that structure. Diagrams occasionally render imperfectly; the explain-then-quiz loop is designed so errors get caught rather than absorbed. If you spot one, tell me and I'll fix the config.

**"Why not just read DDIA / do Grokking?"**
> Do read DDIA — nothing replaces it for depth. Architecto sits earlier and beside it: visual-first for the ~20 building blocks, active recall via quizzes, and design challenges with pushback. Think "whiteboard sessions with a patient senior," not a book replacement.

**"Can I really search for ANY topic? What's the catch?"**
> Pretty much — if it's not in the 300+ topic catalog, the AI generates a full lesson for it (explanation, whiteboard diagrams, quiz) in seconds. On the free tier your first custom-generated topic is free; unlimited generation is part of the paid tier. The curated catalog topics stay free within the daily cap.

**"How is this different from a Udemy course / roadmap.sh?"**
> Static roadmaps are one-size-fits-all. Here you tell the AI your current role and your target (senior backend, staff, engineering manager, whatever) plus any specific goal, and it generates a roadmap *for you* — pulling from the catalog where lessons exist and generating new ones where they don't. Then every step is taught interactively at the whiteboard, with quizzes. Your first career path is free.

**"Is it only system design?"**
> No — system design is the flagship track, but the catalog spans 10 tracks: system design, web development, mobile, data/AI, infrastructure, quality/testing, agile, product management, UX design, and CS fundamentals. Same whiteboard teaching style across all of them.

**"What's the pricing?"**
> Learn mode is free with a daily cap (it costs me real money per session, the cap keeps me solvent). Paid tier unlocks full design generation, interview prep, and voice. Pricing is on the site — and genuinely happy to hear if it feels wrong.

**"What's the stack?"**
> NestJS + Postgres + Prisma on AWS, React 19 + Vite frontend, SSE streaming for all AI endpoints, an LLM API with aggressive prompt caching to make the free tier viable, Mermaid for the hand-drawn diagrams. Happy to go deeper on any of it.

**"Is my data used to train models?"**
> No. Your sessions go through a commercial LLM API that doesn't train on API data, and I don't use your designs for anything except showing them back to you.
