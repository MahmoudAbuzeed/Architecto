import {
  Share2,
  GitBranch,
  Sparkles,
  Trophy,
  Users,
  PenTool,
  Swords,
  Zap,
  BookMarked,
  Code2,
  MessageSquare,
  Target,
  Flame,
  Lightbulb,
  Award,
  Calendar,
  Route,
  ClipboardCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type TipAudience = 'all' | 'solo' | 'enterprise';

export interface DashboardTip {
  id: string;
  title: string;
  body: string;
  icon: LucideIcon;
  href?: string;
  cta?: string;
  audience?: TipAudience;
  /** Feature flag that must be enabled for this tip to show (dead-link guard). */
  flag?: string;
}

export const DASHBOARD_TIPS: DashboardTip[] = [
  {
    id: 'design-export',
    title: 'Export designs as Markdown',
    body: 'Open any design and use the Share menu to export the full architecture, API contracts, and tradeoffs as Markdown.',
    icon: Share2,
    href: '/design',
    cta: 'Open System Design',
  },
  {
    id: 'learn-streak',
    title: 'Keep your learning streak alive',
    body: 'Complete one quiz or challenge per day to grow your streak. Streaks unlock badges and bonus credits.',
    icon: Flame,
    href: '/learn',
    cta: 'Continue learning',
    flag: 'learn',
  },
  {
    id: 'interview-mock',
    title: 'Practice with AI mock interviews',
    body: 'Pick a company, choose a role, and get scored on technical and behavioral rounds with detailed feedback.',
    icon: Swords,
    href: '/interview',
    cta: 'Start a mock',
    flag: 'interview',
  },
  {
    id: 'whiteboard',
    title: 'Whiteboard during interviews',
    body: 'System design rounds include an Excalidraw whiteboard so you can sketch architectures live, just like a real interview.',
    icon: PenTool,
    href: '/interview',
    cta: 'Try it',
    flag: 'interview',
  },
  {
    id: 'flashcards',
    title: 'Review with flashcards',
    body: 'Every learning topic ships with auto-generated flashcards — perfect for spaced repetition before interviews.',
    icon: BookMarked,
    href: '/learn',
    cta: 'Browse topics',
    flag: 'learn',
  },
  {
    id: 'skill-tree',
    title: 'Track progress in your skill tree',
    body: 'Each track has a skill tree that visualizes prerequisites and what to learn next. Unlock nodes by completing topics.',
    icon: GitBranch,
    href: '/learn',
    cta: 'View skill tree',
    flag: 'learn',
  },
  {
    id: 'achievements',
    title: 'Earn achievements as you go',
    body: 'Badges unlock automatically as you finish challenges, hit streaks, and ace quizzes. Check your profile to see them all.',
    icon: Trophy,
    href: '/profile',
    cta: 'See achievements',
  },
  {
    id: 'coding-challenges',
    title: 'Solve real coding challenges',
    body: 'Each topic includes hands-on coding challenges with hidden test cases — graded automatically in your browser.',
    icon: Code2,
    href: '/learn',
    cta: 'Try a challenge',
    flag: 'learn',
  },
  {
    id: 'walkthrough',
    title: 'Follow guided walkthroughs',
    body: 'Topics have narrated, step-by-step walkthroughs that explain architecture decisions as they unfold.',
    icon: Lightbulb,
    href: '/learn',
    cta: 'Open Learn',
    flag: 'learn',
  },
  {
    id: 'gallery',
    title: 'Get inspired by the public gallery',
    body: 'Browse designs other users have published — great reference material when you start a new system.',
    icon: Sparkles,
    href: '/gallery',
    cta: 'Browse gallery',
    flag: 'gallery',
  },
  {
    id: 'company-prep',
    title: 'Prep for specific companies',
    body: 'Pick a target company and get a tailored study plan covering their typical interview format, system design questions, and expected depth.',
    icon: Target,
    href: '/company-prep',
    cta: 'Choose a company',
    flag: 'company_prep',
  },
  {
    id: 'quiz-mode',
    title: 'Quiz yourself in 60 seconds',
    body: 'Quick quizzes are scored instantly with AI feedback that explains why your answer was right — or where you went wrong.',
    icon: MessageSquare,
    href: '/learn',
    cta: 'Take a quiz',
    flag: 'learn',
  },
  {
    id: 'calendar',
    title: 'Plan your study with the calendar',
    body: 'The learning calendar suggests what to tackle each day based on your goals, streak, and progress.',
    icon: Calendar,
    href: '/learn/calendar',
    cta: 'Open calendar',
    flag: 'learn',
  },
  {
    id: 'team-share',
    title: 'Share designs with your team',
    body: 'Open any design, click Share, and pick a team to give every member instant read or edit access.',
    icon: Users,
    href: '/teams',
    cta: 'Open teams',
    audience: 'all',
    flag: 'teams',
  },
  {
    id: 'team-whiteboard',
    title: 'Collaborate on a team whiteboard',
    body: 'Sketch architectures together in real time. Everyone’s cursor is visible, and changes save automatically.',
    icon: Zap,
    href: '/teams',
    cta: 'Open whiteboard',
    audience: 'all',
    flag: 'teams',
  },
  {
    id: 'career-paths',
    title: 'Build career paths for your team',
    body: 'Generate AI-powered learning paths that take engineers from junior to senior — with quizzes and milestones at every level.',
    icon: Route,
    href: '/career-paths',
    cta: 'Open career paths',
    audience: 'enterprise',
    flag: 'career_paths',
  },
  {
    id: 'screening',
    title: 'Hire candidates with AI',
    body: 'Upload CVs and let AI run tailored first-round interviews. Review transcripts and scores in one dashboard.',
    icon: ClipboardCheck,
    href: '/enterprise/screening',
    cta: 'Start hiring',
    audience: 'enterprise',
    flag: 'candidate_screening',
  },
  {
    id: 'kpi-dashboard',
    title: 'Spot skill gaps in your team',
    body: 'The KPI dashboard highlights weak areas across your team so you can focus training where it matters most.',
    icon: Award,
    href: '/enterprise/kpi',
    cta: 'View KPIs',
    audience: 'enterprise',
    flag: 'analytics',
  },
];

const RECENT_KEY = 'architecto:tips:recent';
const RECENT_LIMIT = 10;

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeRecent(ids: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(-RECENT_LIMIT)));
  } catch {
    // ignore quota / privacy mode errors
  }
}

export function pickTip(
  audience: TipAudience,
  /** Returns false when the tip's feature flag is disabled (dead-link guard). */
  flagAllowed: (flag?: string) => boolean = () => true,
): DashboardTip | null {
  const eligible = DASHBOARD_TIPS.filter(
    (t) =>
      (!t.audience || t.audience === 'all' || t.audience === audience) &&
      flagAllowed(t.flag),
  );
  if (eligible.length === 0) return null;

  const recent = new Set(readRecent());
  const fresh = eligible.filter((t) => !recent.has(t.id));
  const pool = fresh.length > 0 ? fresh : eligible;

  const picked = pool[Math.floor(Math.random() * pool.length)];
  writeRecent([...readRecent(), picked.id]);
  return picked;
}
