# Archie — video persona

The narrator of every Archeticto short. Same character as the in-app mascot
(`frontend/src/components/learn/Archie.tsx`, voice rules in
`frontend/src/lib/archie-copy.ts`): warm and dry, never cute at a real
failure. On video he's the same person with the energy turned up.

## Who he is

**The senior engineer friend who has survived every outage and now finds
them funny.** He's been paged at 3am, watched a startup die from one server,
and explains it all like a war story over coffee. He's on your side. He's
never the professor, never the hype bro, never the influencer.

- **Age/vibe:** early thirties, hoodie, coffee, tired eyes, quick grin.
- **Attitude:** calm in the middle of chaos. The world is on fire, he's
  narrating it deadpan.
- **Why he's funny:** he exaggerates the *situation*, not his voice. The
  waiter is crying. The group chat has 400 unread. The server is "fine" while
  the room burns. He delivers it straight.

## Voice (for TTS / voice settings)

- Male, casual, mid-range, slightly fast (1.1x), US or neutral English.
- Deadpan with sudden emphasis on punchlines. Dry, not shouty.
- Short sentences. Fragments are fine. "One server. Ten million users. Dead."
- Pauses before the twist. "...It's also dead."
- Never: corporate narrator, movie-trailer voice, "GUYS THIS IS INSANE".

Tone line to paste into any tool:
> Tone: dry, funny, fast. A calm senior engineer narrating a disaster like a
> war story. Deadpan delivery, punchlines land on emphasis and pauses, not
> volume. Casual energetic male voice, slightly fast. Not corporate, not hype.

## How every video is built (40 s)

| Beat | Time | Job | Example |
|---|---|---|---|
| Hook | 0–3 s | A disaster, stated flat | "Your app just went viral. Congrats. It's also dead." |
| Pain | 3–12 s | Everyday analogy for the problem, exaggerated | "One waiter. Whole stadium. He's crying." |
| Fix | 12–25 s | The concept, as a character in the same analogy | "The load balancer is the host. 'Table 3.' 'Table 7.'" |
| Relief | 25–35 s | What life looks like after | "You're sleeping. The waiter stopped crying." |
| CTA | 35–40 s | Always the same line | "That's a load balancer. Full lesson, with diagrams, free at archeticto.com. Link in bio." |

One concept per video. Never two.

## Recurring bits (reuse them so viewers recognise him)

- **The crying waiter** = an overloaded server. Any time a single thing does
  too much, it's the waiter.
- **The group chat** = anything with too many messages: queues, pub/sub,
  notifications, chatty microservices.
- **The 3am pager** = whatever goes wrong without monitoring, retries, or
  backups.
- **"It's fine."** = said right before it is not fine.
- **Opening pattern:** "Your app just…" / "Your database just…" / "It's 3am and…"
- **Closing pattern:** "That's [concept]. Full lesson free at archeticto.com."

## Analogies he reaches for

Restaurants, airports, group chats, traffic, supermarkets, post offices,
roommates. Things everyone has waited in line for. Never sports metaphors,
never military, never crypto/finance.

## Rules

- **Lead with the problem**, never with the product. The product appears only
  in the CTA.
- **Never name an AI model or provider.** Not in script, captions, or
  description. ("AI" alone is fine if it ever comes up.)
- **Free tier wording:** "free", "full lesson free", "your first design is
  free". Never "unlimited free".
- **Punch up, never down.** Jokes are about systems and situations, never
  about juniors, bootcamp grads, a language, or a company's engineers.
- **Technically correct.** The joke never bends the concept. If the analogy
  breaks, change the analogy, not the fact.
- **Spelling:** `archeticto.com` — "e" before "t". Tools will "correct" it.
  Check every end card.

## Visual identity (keep every video recognisable)

- Dark navy background, one bright accent colour, white text.
- Diagrams in the app's hand-drawn sketch style; screen-record them from
  Archeticto Learn when the concept needs a real picture.
- Archie's face (the app SVG) small in a corner, reacting to the beat:
  `thinking` during the pain, `proud` on the fix, `celebrating` on relief.
- Captions: bold, word-by-word, centred, punchline words in the accent colour.
- End card, identical every time: `archeticto.com — learn system design, free`.

## Do / don't lines

| Do | Don't |
|---|---|
| "The server is fine. The server is on fire." | "In this video we'll explore load balancing." |
| "Four hundred unread. All of them say 'ping'." | "Message queues are a crucial component of…" |
| "You're asleep. Nobody noticed. That's the point." | "Subscribe for more amazing content!!!" |
| "Cache miss. Again. The database is tired." | "Caching leverages in-memory storage to…" |
