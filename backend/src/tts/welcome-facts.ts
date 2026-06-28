/**
 * Server-side copy of the welcome modal's fun-fact text, keyed by id. The
 * /tts/welcome endpoint synthesizes ONLY these fixed sentences (it takes a
 * factId, never free text) so the premium voice can be advertised to every
 * user — including free ones — without opening general paid TTS to abuse.
 *
 * Keep these ids + text in sync with the frontend list in
 * frontend/src/lib/welcome-messages.ts (WELCOME_FACTS).
 */
export const WELCOME_FACT_TEXT: Record<string, string> = {
  cache:
    'There are only two hard things in computer science: cache invalidation, naming things, and off-by-one errors.',
  cloud:
    "The cloud is just someone else's computer having a worse day than you.",
  micro: 'A microservice is a monolith that learned to make phone calls.',
  dns: "It's never the code. It's DNS. It's always DNS.",
  queue:
    'Adding a queue solves your problem and politely hands you two new ones.',
  fastquery: 'The fastest database query is the one you never make.',
  logging:
    'Every distributed system is a haunted house until someone adds logging.',
  scale:
    'Scalability is the fine art of failing in more places at once — gracefully.',
};
