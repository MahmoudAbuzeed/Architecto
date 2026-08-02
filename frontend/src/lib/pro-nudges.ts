/**
 * Playful, honest one-liners shown to free users by the ProTipWidget. Each is
 * tied to a real Pro/Pro+ capability so the copy stays truthful. Intentionally
 * never names internal model names (no "Opus"/"Haiku") — only plain-language
 * capabilities, in a light, funny tone.
 */
export type ProNudge = { id: string; emoji: string; line: string };

export const PRO_NUDGES: ProNudge[] = [
  {
    id: 'smartmodel',
    emoji: '🧠',
    line: "There's a smarter brain flexing behind the Pro door. Wanna let the genius-tier model cook your next design? 🔥",
  },
  {
    id: 'unlimited',
    emoji: '♾️',
    line: 'Your one free design is feeling lonely. Pro lets you spawn as many as your imagination (and coffee) allows.',
  },
  {
    id: 'voice',
    emoji: '🎙️',
    line: 'This app can literally read your architecture out loud. It took a vow of silence until you go Pro. 🤐',
  },
  {
    id: 'credits',
    emoji: '🪙',
    line: 'Free runs on a daily nibble. Pro is unlimited (fair use) — all-you-can-design. Just sayin\'.',
  },
  {
    id: 'career',
    emoji: '🧭',
    line: "There's a whole Career Path mode waiting. It's doing stretches. It's ready. Are you? 💪",
  },
  {
    id: 'cicd',
    emoji: '🚀',
    line: 'Pro+ ships your design straight to CI/CD. Yes, the robots do the boring part.',
  },
];
