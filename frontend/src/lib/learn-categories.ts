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
  IOS: 'from-sky-500/20 to-sky-600/20 border-sky-500/30',
  ANDROID: 'from-lime-500/20 to-lime-600/20 border-lime-500/30',
  MICROSERVICES: 'from-cyan-500/20 to-cyan-600/20 border-cyan-500/30',
  TESTING: 'from-violet-500/20 to-violet-600/20 border-violet-500/30',
  CROSS_PLATFORM: 'from-rose-500/20 to-rose-600/20 border-rose-500/30',
};

/** All valid learn category slugs (for URL sync and validation) */
export const VALID_LEARN_CATEGORIES: LearnCategory[] = Object.keys(
  CATEGORY_GRADIENT_COLORS
) as LearnCategory[];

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
  IOS: 'text-sky-500',
  ANDROID: 'text-lime-500',
  MICROSERVICES: 'text-cyan-500',
  TESTING: 'text-violet-500',
  CROSS_PLATFORM: 'text-rose-500',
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
  IOS: 'bg-sky-500/10 text-sky-700 dark:text-sky-400',
  ANDROID: 'bg-lime-500/10 text-lime-700 dark:text-lime-400',
  MICROSERVICES: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400',
  TESTING: 'bg-violet-500/10 text-violet-700 dark:text-violet-400',
  CROSS_PLATFORM: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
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
  IOS: '#0ea5e9',
  ANDROID: '#84cc16',
  MICROSERVICES: '#06b6d4',
  TESTING: '#8b5cf6',
  CROSS_PLATFORM: '#f43f5e',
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
  MOBILE: 'Mobile Fundamentals',
  AI_ML: 'AI & ML',
  SECURITY: 'Security',
  DATA_ENGINEERING: 'Data Engineering',
  IOS: 'iOS Development',
  ANDROID: 'Android Development',
  MICROSERVICES: 'Microservices & APIs',
  TESTING: 'Testing & QA',
  CROSS_PLATFORM: 'Cross-Platform',
};

// ─── Branch Structure ─────────────────────────────────────────────────────────

export interface CategoryBranch {
  slug: string;
  label: string;
  /** Lucide icon component name */
  icon: string;
  /** Hex color for this branch */
  hex: string;
  categories: LearnCategory[];
}

export const CATEGORY_BRANCHES: CategoryBranch[] = [
  {
    slug: 'fundamentals',
    label: 'Fundamentals',
    icon: 'BookOpen',
    hex: '#f97316',
    categories: ['PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'],
  },
  {
    slug: 'web-dev',
    label: 'Web Development',
    icon: 'Globe',
    hex: '#ec4899',
    categories: ['FRONTEND', 'BACKEND'],
  },
  {
    slug: 'mobile-dev',
    label: 'Mobile Development',
    icon: 'Smartphone',
    hex: '#d946ef',
    categories: ['MOBILE', 'CROSS_PLATFORM', 'IOS', 'ANDROID'],
  },
  {
    slug: 'architecture',
    label: 'Architecture',
    icon: 'Component',
    hex: '#3b82f6',
    categories: ['SYSTEM_DESIGN', 'MICROSERVICES'],
  },
  {
    slug: 'data-ai',
    label: 'Data & AI',
    icon: 'BarChart3',
    hex: '#f59e0b',
    categories: ['DATA_ENGINEERING', 'AI_ML'],
  },
  {
    slug: 'infrastructure',
    label: 'Infrastructure',
    icon: 'Cloud',
    hex: '#6366f1',
    categories: ['DEVOPS', 'SECURITY'],
  },
  {
    slug: 'quality',
    label: 'Quality & Testing',
    icon: 'FlaskConical',
    hex: '#8b5cf6',
    categories: ['TESTING'],
  },
];
