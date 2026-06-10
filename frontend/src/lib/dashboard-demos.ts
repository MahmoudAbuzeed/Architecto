import { PenTool, GraduationCap, Swords, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import sandyAnimation from '@/assets/animations/sandy.json';
import brainAnimation from '@/assets/animations/brain.json';

export type DemoAudience = 'all' | 'solo' | 'enterprise';

export interface DashboardDemo {
  id: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  /** Optional Lottie animation data. If absent, the card falls back to an animated icon. */
  lottie?: object;
  /** Fallback icon when no Lottie file is provided. */
  icon: LucideIcon;
  accent: string;
  iconBg: string;
  audience?: DemoAudience;
  /** Feature flag that must be enabled for this card to show (dead-link guard). */
  flag?: string;
}

export const DASHBOARD_DEMOS: DashboardDemo[] = [
  {
    id: 'design',
    title: 'Design any system in minutes',
    description: 'Describe what you want to build — get architecture diagrams, APIs, database schemas, and tradeoffs back instantly.',
    href: '/design',
    cta: 'Try System Design',
    lottie: sandyAnimation,
    icon: PenTool,
    accent: 'from-violet-500/15 via-blue-500/8 to-transparent',
    iconBg: 'bg-violet-500/10 text-violet-500',
  },
  {
    id: 'learn',
    title: 'Learn with hands-on challenges',
    description: 'Pick a topic, get an interactive walkthrough, then prove it with quizzes and real coding challenges.',
    href: '/learn',
    cta: 'Open Learn',
    lottie: brainAnimation,
    icon: GraduationCap,
    accent: 'from-emerald-500/15 via-teal-500/8 to-transparent',
    iconBg: 'bg-emerald-500/10 text-emerald-500',
    flag: 'learn',
  },
  {
    id: 'interview',
    title: 'Practice interviews with AI',
    description: 'Mock system design and behavioral rounds with whiteboards, code editors, and AI-graded feedback.',
    href: '/interview',
    cta: 'Start a mock',
    icon: Swords,
    accent: 'from-orange-500/15 via-amber-500/8 to-transparent',
    iconBg: 'bg-orange-500/10 text-orange-500',
    flag: 'interview',
  },
  {
    id: 'teams',
    title: 'Collaborate with your team',
    description: 'Share designs, sketch on a shared whiteboard, and keep architecture decisions in one place.',
    href: '/teams',
    cta: 'Explore teams',
    icon: Users,
    accent: 'from-blue-500/15 via-indigo-500/8 to-transparent',
    iconBg: 'bg-blue-500/10 text-blue-500',
    audience: 'enterprise',
    flag: 'teams',
  },
];
