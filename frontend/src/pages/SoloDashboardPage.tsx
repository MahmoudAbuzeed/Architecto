import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { motion } from 'framer-motion';
import {
  PenTool,
  GraduationCap,
  Swords,
  Users,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  X,
} from 'lucide-react';
import { getTrackInfo } from '@/lib/learning-tracks';
import type { LearningTrack } from '@/types';
import { SEO } from '@/components/SEO';
import { NewUserDemos } from '@/components/dashboard/NewUserDemos';
import { TipOfTheDay } from '@/components/dashboard/TipOfTheDay';
import { useIsNewUser } from '@/hooks/useIsNewUser';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { StarBorder } from '@/components/animations/StarBorder';
import { RotatingText } from '@/components/animations/RotatingText';
import { ShinyText } from '@/components/animations/ShinyText';
import { GradientMesh } from '@/components/animations/GradientMesh';

interface ModuleCard {
  key: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  iconBg: string;
  /** Accent hex for the spotlight glow / recommended border. */
  accent: string;
  href: string;
  flag?: string;
}

function buildModules(track: LearningTrack): ModuleCard[] {
  const info = getTrackInfo(track);
  return [
    {
      key: 'design',
      title: 'System Design',
      subtitle: 'Architecture Studio',
      description: 'Design systems from scratch, get AI-powered architecture diagrams, database designs, API contracts, and scaling strategies.',
      icon: <PenTool className="h-6 w-6" />,
      gradient: 'from-violet-500/10 via-blue-500/5 to-transparent',
      iconBg: 'bg-violet-500/10 text-violet-500',
      accent: '#8b5cf6',
      href: '/design',
    },
    {
      key: 'learn',
      title: 'Start Learning',
      subtitle: 'Interactive Learning',
      description: `Interactive lessons, quizzes, and coding challenges — ${info.label.toLowerCase()} and beyond.`,
      icon: <GraduationCap className="h-6 w-6" />,
      gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
      iconBg: 'bg-emerald-500/10 text-emerald-500',
      accent: '#10b981',
      href: '/learn',
      flag: 'learn',
    },
    {
      key: 'interview',
      title: 'Interview Prep',
      subtitle: 'AI Mock Interviews',
      description: 'Practice technical interviews with AI. Get scored, receive feedback, and prepare for specific companies.',
      icon: <Swords className="h-6 w-6" />,
      gradient: 'from-orange-500/10 via-amber-500/5 to-transparent',
      iconBg: 'bg-orange-500/10 text-orange-500',
      accent: '#f97316',
      href: '/interview',
      flag: 'interview',
    },
  ];
}

export function SoloDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const isEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const { hasTeams } = useTeamSettings();
  const isNewUser = useIsNewUser();

  const accessDenied = (location.state as { accessDenied?: string } | null)?.accessDenied;
  const [accessDeniedMsg, setAccessDeniedMsg] = useState<string | null>(accessDenied ?? null);
  useEffect(() => {
    if (accessDenied) {
      // Clear the one-time state so a refresh doesn't re-show the banner
      window.history.replaceState({}, '');
    }
  }, [accessDenied]);

  const track = user?.primaryTrack ?? 'SYSTEM_DESIGN';
  const trackInfo = getTrackInfo(track);
  const modules = buildModules(track);
  // Admins bypass feature flag gates so they can see every module
  const visibleModules = modules.filter((m) => !m.flag || user?.isAdmin || isEnabled(m.flag));
  // Surface the team workspace to solo-plan users who are part of a team
  // (team owner whose plan lapsed, members invited without an enterprise account, etc.)
  if (hasTeams && (user?.isAdmin || isEnabled('teams'))) {
    visibleModules.push({
      key: 'teams',
      title: 'Team Workspace',
      subtitle: 'Collaboration',
      description: 'Shared designs, whiteboards, comments, and architecture decision records for your team.',
      icon: <Users className="h-6 w-6" />,
      gradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
      iconBg: 'bg-blue-500/10 text-blue-500',
      accent: '#3b82f6',
      href: '/teams',
    });
  }
  // Highlight one card as the primary next step: new users → learn, returning → design.
  const recommendedKey =
    (isNewUser ? ['learn', 'design'] : ['design', 'learn']).find((k) =>
      visibleModules.some((m) => m.key === k),
    ) ?? visibleModules[0]?.key;
  const firstName = user?.name?.split(' ')[0] || 'there';
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 5) return `Burning the midnight oil, ${firstName}`;
    if (h < 12) return `Good morning, ${firstName}`;
    if (h < 18) return `Good afternoon, ${firstName}`;
    return `Good evening, ${firstName}`;
  })();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <SEO title="Dashboard" description="Your Architecto dashboard." path="/dashboard" />
      {accessDeniedMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{accessDeniedMsg}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setAccessDeniedMsg(null)}
            className="shrink-0 rounded p-0.5 hover:bg-amber-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <div className="relative mb-10 pt-2 pb-6">
        <GradientMesh />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">{trackInfo.label} Track</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            <ShinyText>{greeting}</ShinyText>
          </h1>
          <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-2xl">
            Your AI copilot to{' '}
            <RotatingText
              className="font-semibold text-foreground"
              words={['design systems.', 'learn faster.', 'ace interviews.']}
            />
          </p>
        </div>
      </div>

      {isNewUser && <NewUserDemos audience="solo" />}
      <TipOfTheDay audience="solo" />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {visibleModules.map((mod, i) => {
          const isRecommended = mod.key === recommendedKey;
          const inner = (
            <button
              onClick={() => navigate(mod.href)}
              className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br ${mod.gradient} bg-card p-5 sm:p-6 text-left transition-all duration-200 group hover:shadow-lg ${
                isRecommended ? '' : 'border hover:border-primary/30'
              }`}
            >
              <SpotlightOverlay color={`${mod.accent}22`} />
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`h-12 w-12 rounded-xl ${mod.iconBg} flex items-center justify-center transition-transform duration-200 group-hover:scale-110`}
                  >
                    {mod.icon}
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
                <h2 className="text-lg font-semibold mb-0.5">{mod.title}</h2>
                <p className="text-xs font-medium text-muted-foreground/70 uppercase tracking-wider mb-2">
                  {mod.subtitle}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {mod.description}
                </p>
                {isRecommended && (
                  <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                    <Sparkles className="h-3 w-3" /> Recommended for you
                  </span>
                )}
              </div>
            </button>
          );
          return (
            <motion.div
              key={mod.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
            >
              <TiltCard className="h-full" max={5}>
                {isRecommended ? (
                  <StarBorder color={mod.accent} className="h-full">
                    {inner}
                  </StarBorder>
                ) : (
                  inner
                )}
              </TiltCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
