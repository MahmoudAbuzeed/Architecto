# Hacker News — Show HN

- **Where:** https://news.ycombinator.com/submit
- **When:** Tuesday–Thursday, 8–10am ET sharp (3–5pm Egypt). **One shot** — don't repost the same week. Do this in week 4, after fixing feedback from Reddit/IH rounds.
- **Spice:** dry wit only, one on-brand joke
- **Status:** [ ] not posted

---

## Title

Show HN: Architecto – an AI teacher that draws system design diagrams as it explains

## URL

https://archeticto.com

## First comment (post immediately after submitting)

Hi HN, solo builder here.

Architecto teaches system design with an AI teacher that draws on a whiteboard while it talks — diagrams appear stroke by stroke (Mermaid hand-drawn mode) as each concept is introduced, followed by quizzes and design challenges where you defend your choices. There's a curated catalog of a few hundred topics, and if you search for one that isn't there, it generates the full lesson on demand — so the catalog isn't really the boundary. The same generation powers a career-path mode: given a current and target role, it plans a roadmap and creates the missing lessons. The Learn mode is free.

Why I built it: AI-generated architectures are confidently wrong often enough that accepting them blindly is a liability. I wanted a way to train the judgment to challenge them — and I'm aware of the irony that the trainer is itself an AI. The design decision that follows from that: it's built as a sparring partner (it pushes back, throws counterexamples, makes you justify tradeoffs) rather than an answer machine.

Technical bits that might interest you: SSE streaming for anything slower than ~60s (CloudFront's idle timeout taught me that the hard way), prompt caching with a long TTL to make a free tier economically viable, model tiering (a lighter model for the free tier — it holds diagram-format adherence surprisingly well; a stronger one for paid), and a monthly budget circuit-breaker so a traffic spike can't bankrupt me.

Honest limitations: diagrams occasionally come out wrong — which, given the product's whole thesis is "AI is sometimes wrong," is at least on-brand. The voice narration is cloud TTS and sounds like it. The free tier has a daily cap.

Would love feedback, especially from people who've taught or interviewed system design.

---

## Notes

- Never argue in the comments. Concede valid criticism, fix fast, report back in-thread ("good catch — fixed").
- Have the site load fast that morning; HN traffic is a spike. Watch error monitoring all day.
- If it doesn't take off (most don't), it's allowed to resubmit once after a few weeks with a tweaked title.
