import type { LearnCategory } from '@/types';

/** Unique color per category - no overlapping hues across the app */
export const CATEGORY_GRADIENT_COLORS: Record<LearnCategory, string> = {
  SYSTEM_DESIGN: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
  PROBLEM_SOLVING: 'from-orange-500/20 to-orange-600/20 border-orange-500/30',
  DATA_STRUCTURES: 'from-green-500/20 to-green-600/20 border-green-500/30',
  DESIGN_PATTERNS: 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
  DEVOPS: 'from-indigo-500/20 to-indigo-600/20 border-indigo-500/30',
  FRONTEND: 'from-pink-500/20 to-pink-600/20 border-pink-500/30',
  BACKEND: 'from-teal-500/20 to-teal-600/20 border-teal-500/30',
  MOBILE: 'from-fuchsia-500/20 to-fuchsia-600/20 border-fuchsia-500/30',
  AI_ML: 'from-amber-500/20 to-amber-600/20 border-amber-500/30',
  SECURITY: 'from-red-500/20 to-red-600/20 border-red-500/30',
  DATA_ENGINEERING: 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/30',
};

/** Icon text color classes - keyed by category slug */
export const CATEGORY_ICON_COLORS: Record<string, string> = {
  SYSTEM_DESIGN: 'text-blue-500',
  PROBLEM_SOLVING: 'text-orange-500',
  DATA_STRUCTURES: 'text-green-500',
  DESIGN_PATTERNS: 'text-purple-500',
  DEVOPS: 'text-indigo-500',
  FRONTEND: 'text-pink-500',
  BACKEND: 'text-teal-500',
  MOBILE: 'text-fuchsia-500',
  AI_ML: 'text-amber-500',
  SECURITY: 'text-red-500',
  DATA_ENGINEERING: 'text-emerald-500',
};

/** For badges/chips (bg + text) */
export const CATEGORY_BADGE_COLORS: Record<string, string> = {
  SYSTEM_DESIGN: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  PROBLEM_SOLVING: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
  DATA_STRUCTURES: 'bg-green-500/10 text-green-700 dark:text-green-400',
  DESIGN_PATTERNS: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
  DEVOPS: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400',
  FRONTEND: 'bg-pink-500/10 text-pink-700 dark:text-pink-400',
  BACKEND: 'bg-teal-500/10 text-teal-700 dark:text-teal-400',
  MOBILE: 'bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-400',
  AI_ML: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  SECURITY: 'bg-red-500/10 text-red-700 dark:text-red-400',
  DATA_ENGINEERING: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
};

/** Actual hex colors for SVG strokes/fills (Tailwind classes don't apply to SVG attributes) */
export const CATEGORY_HEX_COLORS: Record<string, string> = {
  SYSTEM_DESIGN: '#3b82f6',
  PROBLEM_SOLVING: '#f97316',
  DATA_STRUCTURES: '#22c55e',
  DESIGN_PATTERNS: '#a855f7',
  DEVOPS: '#6366f1',
  FRONTEND: '#ec4899',
  BACKEND: '#14b8a6',
  MOBILE: '#d946ef',
  AI_ML: '#f59e0b',
  SECURITY: '#ef4444',
  DATA_ENGINEERING: '#10b981',
};

export const CATEGORY_LABELS: Record<string, string> = {
  ALL: 'All Categories',
  SYSTEM_DESIGN: 'System Design',
  PROBLEM_SOLVING: 'Problem Solving',
  DATA_STRUCTURES: 'Data Structures',
  DESIGN_PATTERNS: 'Design Patterns',
  DEVOPS: 'DevOps',
  FRONTEND: 'Frontend',
  BACKEND: 'Backend',
  MOBILE: 'Mobile',
  AI_ML: 'AI & ML',
  SECURITY: 'Security',
  DATA_ENGINEERING: 'Data Engineering',
};
