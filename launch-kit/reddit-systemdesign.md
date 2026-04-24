# Reddit — r/systemdesign

**Subreddit:** https://www.reddit.com/r/systemdesign/
**Note:** This sub is more technical. They appreciate depth and honesty.

---

**Title:** Built a free tool with AI-narrated walkthroughs for 100+ system design topics + mock interviews (24 roles × 6 levels)

**Body:**

Hey folks. Built this for exactly this community and wanted to share it.

Quick context: I was deep in system design prep, and while the theory resources out there are great (DDIA is goated), I couldn't find anything that taught the *reasoning* behind designs interactively and let me actually practice.

So I built Architecto. Three things it does, with the most important one first:

**1. Narrated walkthroughs — the part that's actually new**

100+ topics (distributed systems, microservices, databases, caching, message queues, load balancing, consensus algorithms, event sourcing, CQRS, CDN architecture, you name it). Each topic is a voiced AI walkthrough where the diagram is built step-by-step on screen while the narrator explains every decision — in the order an engineer would actually think through it.

No more "First, let's understand what scalability means" intros. Just the topic.

Works in 30+ languages with natural voices (Google Cloud Chirp3-HD) — English, Arabic dialects, Hindi, Spanish, French, Portuguese, German, Chinese. For non-English speakers this is genuinely useful; these topics rarely get native voice coverage.

**2. Mock interviews that actually hurt (in a good way)**

Pick your target role — backend, frontend, devops, data engineering, ML, platform, PM, whatever (24 options). Then pick your seniority level from junior to lead.

The AI walks you through the full interview: requirements gathering → high-level design → component deep dives → scaling → tradeoffs. Afterwards you get a breakdown of what you did well and where you fumbled. It adjusts expectations based on your level — what's fine for a junior won't cut it for a senior. Company-specific question packs for the places you're actually applying.

**3. Architecture diagram generation**

Describe a system in plain English, get Mermaid diagrams, DB schemas, API contracts, scaling notes, tradeoff analysis. Public gallery where people share their designs and you can fork them.

**Bonus for devs:** MCP server (use Architecto as a Claude Desktop skill) and a CLI with device-flow auth. Learning calendar with scheduled reminders if you want to turn prep into a habit.

Free, no credit card: https://www.archeticto.com

I hang out in this sub a lot so I built what I wanted to exist. If a topic or role is missing, tell me — I'm still actively adding. And if you try a walkthrough, I'd love to hear whether the pacing/depth feels right.
