import { LearnCategory, LearningTrack } from '@prisma/client';
import { TRACK_TO_BRANCHES } from '../common/constants/learning-tracks';
import { CATEGORY_BRANCHES } from '../learn/learn-prompts';

// ─── Category groups (mobile drill chips) ─────────────────────────────
// The mobile app shows three coarse buckets instead of the ~110-category
// learn tree. Management = Agile & Process branch, Product = Product
// Management + UX & Design branches; Engineering is computed as the
// complement so new enum values default to engineering instead of
// silently vanishing from the drill list.

export type RepCategoryGroup = 'engineering' | 'management' | 'product';

const MANAGEMENT_CATEGORIES: LearnCategory[] = [
  LearnCategory.SCRUM_MASTER,
  LearnCategory.PRODUCT_OWNER,
  LearnCategory.AGILE_COACHING,
  LearnCategory.KANBAN,
  LearnCategory.LEAN,
  LearnCategory.PROJECT_MANAGEMENT,
  LearnCategory.SAFE,
  LearnCategory.SPRINT_PLANNING,
  LearnCategory.RETROSPECTIVES,
  LearnCategory.AGILE_METRICS,
  LearnCategory.RELEASE_MANAGEMENT,
  LearnCategory.STAKEHOLDER_MANAGEMENT,
];

const PRODUCT_CATEGORIES: LearnCategory[] = [
  LearnCategory.UX_RESEARCH,
  LearnCategory.PRODUCT_ANALYTICS,
  LearnCategory.GROWTH,
  LearnCategory.PRODUCT_STRATEGY,
  LearnCategory.PRODUCT_DISCOVERY,
  LearnCategory.ROADMAPPING,
  LearnCategory.USER_STORY_MAPPING,
  LearnCategory.PRIORITIZATION,
  LearnCategory.AB_TESTING,
  LearnCategory.PRODUCT_LED_GROWTH,
  LearnCategory.MARKET_RESEARCH,
  LearnCategory.UI_DESIGN,
  LearnCategory.INTERACTION_DESIGN,
  LearnCategory.UX_DESIGN,
  LearnCategory.DESIGN_SYSTEMS,
  LearnCategory.USER_TESTING,
  LearnCategory.INFORMATION_ARCHITECTURE,
  LearnCategory.ACCESSIBILITY_DESIGN,
  LearnCategory.MOTION_DESIGN,
  LearnCategory.DESIGN_THINKING,
  LearnCategory.CONTENT_STRATEGY,
];

const ENGINEERING_CATEGORIES: LearnCategory[] = Object.values(
  LearnCategory,
).filter(
  (c) => !MANAGEMENT_CATEGORIES.includes(c) && !PRODUCT_CATEGORIES.includes(c),
);

export const CATEGORY_GROUPS: Record<RepCategoryGroup, LearnCategory[]> = {
  engineering: ENGINEERING_CATEGORIES,
  management: MANAGEMENT_CATEGORIES,
  product: PRODUCT_CATEGORIES,
};

export function groupForCategory(category: LearnCategory): RepCategoryGroup {
  if (MANAGEMENT_CATEGORIES.includes(category)) return 'management';
  if (PRODUCT_CATEGORIES.includes(category)) return 'product';
  return 'engineering';
}

// ─── Session timing ───────────────────────────────────────────────────
// One rep is pitched as a ~5-minute voice session regardless of the
// question's web-interview estimate. InterviewQuestion.estimatedMinutes
// stays untouched (the web interview module still uses it).

export const REP_TARGET_SECONDS = 300;

// ─── Track metadata (mobile catalog) ──────────────────────────────────
// track ↔ branch is 1:1 (TRACK_TO_BRANCHES), so a track's label/icon/hex
// and category list come straight from its owning branch. Derived here so
// the rep module never has to touch the shared learn files.

export interface TrackMeta {
  label: string;
  icon: string;
  hex: string;
  categories: LearnCategory[];
}

export function trackMeta(track: LearningTrack): TrackMeta {
  const branchSlug = TRACK_TO_BRANCHES[track]?.[0];
  const branch = CATEGORY_BRANCHES.find((b) => b.slug === branchSlug);
  return {
    label: branch?.label ?? track,
    icon: branch?.icon ?? 'BookOpen',
    hex: branch?.hex ?? '#f97316',
    categories: (branch?.categories ?? []) as LearnCategory[],
  };
}

// ─── Scoring bands & XP ───────────────────────────────────────────────
// Bands drive both the XP award and the mobile copy/color; the numeric
// 0–10 score still travels alongside for the score ring.

export type RepScoreLabel = 'strong' | 'almost' | 'keep-going';

export function scoreLabelFor(score: number): RepScoreLabel {
  if (score >= 8) return 'strong';
  if (score >= 5) return 'almost';
  return 'keep-going';
}

export const DAILY_XP: Record<RepScoreLabel, number> = {
  strong: 50,
  almost: 35,
  'keep-going': 20,
};

export const DRILL_XP: Record<RepScoreLabel, number> = {
  strong: 25,
  almost: 15,
  'keep-going': 10,
};

export const FOLLOW_UP_XP = 15;
export const FOLLOW_UP_CONSOLATION_XP = 5;

// ─── Probing sessions (opt-in multi-turn drill completion) ────────────
// With `probing: true` a weak first answer opens a short session of 1-3
// targeted probes instead of finishing immediately. Streak/XP/DailyRep
// marking still land on the FIRST answer — probes only add bonus XP and a
// combined final score, so an abandoned session never holds a streak
// hostage.

// First answers scoring at/above this with no missed topics skip probing.
export const PROBE_TRIGGER_SCORE = 8;
// Probe count ceiling per session, by plan.
export const MAX_PROBES = 3;
export const FREE_MAX_PROBES = Number(process.env.FREE_MAX_PROBES ?? 1);
// XP per answered probe: full when the gap was addressed, consolation not.
export const PROBE_XP = 15;
export const PROBE_CONSOLATION_XP = 5;
// Extra XP when the session closes every open gap.
export const SESSION_MASTERY_BONUS_XP = 10;
// Sessions older than this are lazily finalized on the next read/write.
export const PROBE_SESSION_TTL_HOURS = 24;

// ─── Free-tier limits (env-overridable, mirrors plan-limit defaults) ──

export const FREE_DRILL_DAILY_LIMIT = Number(
  process.env.FREE_DRILL_DAILY_LIMIT ?? 3,
);
export const FREE_REP_TTS_DAILY_LIMIT = Number(
  process.env.FREE_REP_TTS_DAILY_LIMIT ?? 15,
);

// Don't re-serve a question the user answered within this window.
export const RECENT_REPEAT_WINDOW_DAYS = 60;

// Difficulty ladder for the daily pick, by completed graded attempts.
export function allowedDifficulties(completedCount: number): string[] {
  if (completedCount < 5) return ['easy'];
  if (completedCount < 20) return ['easy', 'medium'];
  return ['medium', 'hard'];
}

// Languages accepted for rep grading + rep TTS. Copied verbatim from the
// learn DTO allow-list; unlike the global /tts/synthesize gate this list
// includes Arabic — rep audio synthesizes fixed question text server-side,
// so the cost/abuse profile matches /tts/welcome, not free-text synthesis.
export const REP_LANGUAGES = [
  'en',
  'ar',
  'ar-eg',
  'ar-sa',
  'ar-lb',
  'ar-sy',
  'ar-iq',
  'ar-ma',
  'ar-dz',
  'ar-tn',
  'ar-jo',
  'ar-ae',
  'ar-kw',
  'ar-sd',
  'es',
  'fr',
  'hi',
  'de',
  'pt',
  'zh',
  'ja',
  'ko',
  'tr',
] as const;

export function isArabicLang(lang?: string): boolean {
  return !!lang && (lang === 'ar' || lang.startsWith('ar-'));
}

// FNV-1a — tiny deterministic hash for the daily question pick.
export function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}
