import { formatInTimeZone } from 'date-fns-tz';

// ─── Daily micro-lesson config ────────────────────────────────────────
//
// The mobile "5 minutes a day" loop: one condensed lesson (text + TTS) for
// the next uncompleted topic in the user's track, plus 3–5 MCQs. Completing
// it marks the underlying LearnTopic complete (LearnService.completeTopic),
// so mobile and web progress stay in sync.

export const MICRO_LESSON_QUESTION_MIN = 3;
export const MICRO_LESSON_QUESTION_MAX = 5;

// Completing the dose is worth 50 XP flat; each correct answer adds 5. A
// perfect 5/5 lands at 75 XP — the same default LearnService.completeTopic
// awards for a topic finished on the web.
export const MICRO_LESSON_XP_BASE = 50;
export const MICRO_LESSON_XP_PER_CORRECT = 5;

// The lesson body + MCQs is a bigger generation than the 6-MCQ assessment;
// give it more headroom. Still one-shot-and-cache, so at most twice per
// (topic, language) ever.
export const MICRO_LESSON_MAX_TOKENS = 3500;

// A ~5-minute read is roughly 600–800 words; reject anything obviously
// truncated so a half-generated lesson never gets cached.
export const MICRO_LESSON_MIN_BODY_WORDS = 300;

// Per-user/day TTS cap for FREE users (Pro skips it). A daily lesson mp3 is a
// few MB, so this is a brake on egress on top of the file cache.
export const FREE_LESSON_TTS_DAILY_LIMIT = Number(
  process.env.FREE_LESSON_TTS_DAILY_LIMIT ?? 3,
);

// Freemium gate for the topic-browse "keep learning" path
// (/learn/daily/lesson/:slug). Everyone gets one auto-picked daily dose
// (/learn/daily) for free; browsing ANY topic on demand is unlimited practice,
// so it's Pro-only — free users hit the paywall (403 UPGRADE_REQUIRED). Mirrors
// web's free-vs-Pro learn gating. Set TOPIC_BROWSE_PRO_ONLY=false to open it up
// (e.g. a promo) without a deploy.
export const TOPIC_BROWSE_PRO_ONLY =
  (process.env.TOPIC_BROWSE_PRO_ONLY ?? 'true') !== 'false';

// Base language codes the lesson is generated in (region stripped, e.g.
// "ar-eg" → "ar"). Cached globally per (topicSlug, language), so an
// unvalidated language code would be a permanent cache-miss + fresh Haiku
// generation for any junk value. Clamp to this allowlist — verbatim from
// assessment.service's SUPPORTED_ASSESSMENT_LANGUAGES.
export const SUPPORTED_LESSON_LANGUAGES = new Set([
  'en',
  'ar',
  'es',
  'fr',
  'hi',
  'de',
  'pt',
  'zh',
  'ja',
  'ko',
  'tr',
]);

/** Region-stripped, allowlist-clamped base language code. */
export function normalizeLessonLanguage(language?: string): string {
  const base = (language || 'en').split('-')[0].toLowerCase();
  return SUPPORTED_LESSON_LANGUAGES.has(base) ? base : 'en';
}

/**
 * The user's LOCAL calendar day as "YYYY-MM-DD". This is the one-per-day gate
 * key, so the day boundary must follow the user's timezone (a user in Tokyo
 * and one in LA at the same UTC instant can be on different days). Falls back
 * to UTC for an invalid/unknown tz string rather than throwing.
 */
export function userDateKey(
  now: Date,
  timezone: string | null | undefined,
): string {
  const tz = timezone || 'UTC';
  try {
    return formatInTimeZone(now, tz, 'yyyy-MM-dd');
  } catch {
    return formatInTimeZone(now, 'UTC', 'yyyy-MM-dd');
  }
}

/**
 * Strip markdown to plain prose for TTS. The lesson body is read aloud, so
 * headings, emphasis, code fences, and link syntax must not be spoken. The
 * generation prompt already forbids tables/diagrams; this handles the inline
 * markup the model still produces (## headings, **bold**, `code`, - bullets,
 * [text](url) links).
 */
export function stripMarkdownForSpeech(markdown: string): string {
  return (
    markdown
      // Drop fenced code blocks entirely — never spoken.
      .replace(/```[\s\S]*?```/g, ' ')
      // Links [text](url) → text
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      // Images ![alt](url) → alt
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      // Headings: strip leading #'s but keep the heading text as a sentence.
      .replace(/^#{1,6}\s+/gm, '')
      // Blockquote markers
      .replace(/^>\s?/gm, '')
      // List markers (-, *, +, 1.) at line start → nothing
      .replace(/^\s*[-*+]\s+/gm, '')
      .replace(/^\s*\d+\.\s+/gm, '')
      // Bold/italic/strikethrough markers
      .replace(/(\*\*|__)(.*?)\1/g, '$2')
      .replace(/(\*|_)(.*?)\1/g, '$2')
      .replace(/~~(.*?)~~/g, '$1')
      // Inline code backticks
      .replace(/`([^`]+)`/g, '$1')
      // Collapse whitespace
      .replace(/\s+/g, ' ')
      .trim()
  );
}
