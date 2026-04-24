# Hacker News — Show HN Post

---

## Title

Show HN: Architecto – AI system design with narrated walkthroughs and a CLI

## URL

https://www.archeticto.com

## Body

Hi HN,

Architecto is an AI system design platform I've been building solo for 6 months.

The core idea that I haven't seen elsewhere: every topic (100+ of them) ships as a **narrated walkthrough** — a voiced AI lesson where the architecture diagram is built step-by-step on screen while the narrator explains each decision. Like a short, on-demand lecture with a live whiteboard. Runs in 30+ languages (Google Cloud Chirp3-HD voices), including Arabic dialects, Hindi, and Chinese.

Other things it does:

- **Architecture generation** — plain English → Mermaid diagrams, DB schema, API contracts, scaling notes, tradeoffs.
- **Mock system design interviews** — 24 roles × 6 seniority levels. Multi-phase format (requirements → design → deep dive → scaling). Scored with written feedback. Company-specific question packs.
- **Adaptive learn track** — 100+ topics with quizzes and coding challenges. Learning calendar + scheduled reminders.
- **CLI + MCP server** — use Architecto as a Claude Desktop skill or from the terminal. Auth via device flow.
- **Gallery** — browse/fork published designs.

Stack: NestJS 11, React 19, Prisma 5 + PostgreSQL 16, Claude API (reasoning), Google Cloud TTS (voice), Mermaid + React Flow + Excalidraw + Monaco. 50+ DB models, ~25 backend modules.

Free tier, no credit card. Pro is $19/mo for unlimited generations.

I'd love brutal feedback — especially on the walkthrough format and on the MCP integration, both of which are new.

---

## Prepared Responses for Common HN Questions

### "How is this different from ChatGPT / Claude?"
Structured output with actually rendered diagrams (not just markdown), domain-specific prompts, progress tracking, interview simulation, and voiced walkthroughs. The MCP server is there specifically so Claude users can call into Architecto when they need architecture-grade output inside their normal Claude session.

### "Why voice / narrated walkthroughs?"
Static diagrams and text explain *what* a system looks like. A step-by-step narrated build explains *why* each piece was chosen, in the order a staff engineer would actually reason about it. Also: non-English speakers have been underserved — Arabic-dialect narration in particular didn't exist for this kind of content.

### "What's the business model?"
Freemium. Free tier: limited credits, limited sessions. Pro: $19/mo unlimited. Pro+ and Team tiers exist. Lemon Squeezy for payments.

### "Why Claude and not GPT-4?"
Better at long-form structured reasoning for architecture decisions; more consistent output shape for diagrams; large context window lets the mock-interview state stay coherent across phases.

### "What about privacy / data?"
Sessions tied to user accounts. No training on user data. JWT (RS256) + Google OAuth. TTS runs through Google Cloud; audio isn't retained.

### "How accurate is the generated architecture?"
Good enough to use as a starting point or an interview prep tool; not good enough that you should deploy it unreviewed. The tradeoffs it surfaces are usually the most valuable part.

### "Can I self-host?"
Not yet. The MCP server + CLI are the closest thing — they give you programmatic access to the hosted service from your own environment.

---

## HN Posting Tips

- Post between 8-10am EST on a weekday
- Never ask for upvotes (against rules)
- Respond within minutes — threads move fast
- Be online for 4-6 hours if it gets traction
- Link to a short demo video in the first comment — ideally a walkthrough playing with voice audible
