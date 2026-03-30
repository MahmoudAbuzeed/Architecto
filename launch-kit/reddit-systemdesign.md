# Reddit — r/systemdesign

**Subreddit:** https://www.reddit.com/r/systemdesign/
**Note:** This sub is more technical. They appreciate depth and honesty.

---

**Title:** Made a free tool that runs AI mock system design interviews — 24 roles, 6 seniority levels, full scoring

**Body:**

Hey folks. I built something for this exact community and wanted to share it.

Quick context: I was deep in system design prep, and while the theory resources out there are great (DDIA is goated), I couldn't find anything that let me actually *practice* designing systems interactively and get real feedback.

So I built Architecto. It does three things:

**1. Mock interviews that actually hurt (in a good way)**

You pick your target role — backend, frontend, devops, data engineering, ML, platform, PM, whatever (24 options). Then pick your seniority level from junior to lead.

The AI walks you through the full interview: requirements gathering → high-level design → component deep dives → scaling → tradeoffs. Afterwards you get a breakdown of what you did well and where you fumbled. It adjusts expectations based on your level — what's fine for a junior won't cut it for a senior.

**2. Learning across 111 topics**

Everything from basic networking up to consensus algorithms, event sourcing, CQRS, the works. The AI tutors you and adapts — if you already get caching basics, it skips ahead to cache invalidation and consistency problems. There are quizzes and coding challenges to make sure you actually learned and aren't just nodding along.

**3. Architecture diagram generation**

Describe a system in plain English, get Mermaid diagrams, DB schemas, API contracts, scaling notes. There's a public gallery where people share their designs and you can fork them.

It's free, no credit card: https://www.archeticto.com

I hang out in this sub a lot so I built what I wanted to exist. If there's a topic or role that's missing, I want to know — still actively adding stuff.
