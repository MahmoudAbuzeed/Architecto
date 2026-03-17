import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { motion } from 'framer-motion';
import {
  PenTool,
  GraduationCap,
  Swords,
  Search,
  Users,
  Route,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface ModuleCard {
  key: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  iconBg: string;
  href: string;
  flag?: string;
}

const MODULES: ModuleCard[] = [
  {
    key: 'design',
    title: 'Design',
    subtitle: 'Architecture Studio',
    description: 'Design systems from scratch, get AI-powered architecture diagrams, database designs, API contracts, and scaling strategies.',
    icon: <PenTool className="h-6 w-6" />,
    gradient: 'from-violet-500/10 via-blue-500/5 to-transparent',
    iconBg: 'bg-violet-500/10 text-violet-500',
    href: '/design',
  },
  {
    key: 'learn',
    title: 'Learn',
    subtitle: 'Learning Platform',
    description: 'Master system design with 70+ interactive topics, quizzes, coding challenges, and gamified progress tracking.',
    icon: <GraduationCap className="h-6 w-6" />,
    gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    iconBg: 'bg-emerald-500/10 text-emerald-500',
    href: '/learn',
    flag: 'learn',
  },
  {
    key: 'interview',
    title: 'Interview',
    subtitle: 'Mock Interviews',
    description: 'Practice system design interviews with an AI interviewer. Get real-time feedback, scoring, and voice conversations.',
    icon: <Swords className="h-6 w-6" />,
    gradient: 'from-orange-500/10 via-amber-500/5 to-transparent',
    iconBg: 'bg-orange-500/10 text-orange-500',
    href: '/interview',
    flag: 'interview',
  },
  {
    key: 'analyze',
    title: 'Analyze',
    subtitle: 'Architecture Review',
    description: 'Upload your existing architecture and get an AI-powered review with scores, improvements, and actionable suggestions.',
    icon: <Search className="h-6 w-6" />,
    gradient: 'from-cyan-500/10 via-sky-500/5 to-transparent',
    iconBg: 'bg-cyan-500/10 text-cyan-500',
    href: '/analyze',
    flag: 'analyze',
  },
  {
    key: 'paths',
    title: 'Career Paths',
    subtitle: 'Growth Roadmaps',
    description: 'AI-generated personalized learning paths to guide your career from junior to senior and beyond.',
    icon: <Route className="h-6 w-6" />,
    gradient: 'from-pink-500/10 via-rose-500/5 to-transparent',
    iconBg: 'bg-pink-500/10 text-pink-500',
    href: '/career-paths',
    flag: 'career_paths',
  },
  {
    key: 'teams',
    title: 'Teams',
    subtitle: 'Collaboration',
    description: 'Collaborate on designs with your team. Share sessions, whiteboard together, and comment on architectures.',
    icon: <Users className="h-6 w-6" />,
    gradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
    iconBg: 'bg-blue-500/10 text-blue-500',
    href: '/teams',
    flag: 'teams',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isEnabled = useFeatureFlagStore((s) => s.isEnabled);

  const visibleModules = MODULES.filter((m) => !m.flag || isEnabled(m.flag));
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-primary">Architecto Platform</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-2xl">
          Choose a module to get started. Each tool is designed to help you master a different aspect of software architecture.
        </p>
      </div>

      {/* Module Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {visibleModules.map((mod, i) => (
          <motion.div
            key={mod.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
          >
            <button
              onClick={() => navigate(mod.href)}
              className={`w-full text-left rounded-2xl border bg-gradient-to-br ${mod.gradient} bg-card p-5 sm:p-6 hover:shadow-lg hover:border-primary/30 transition-all duration-200 group`}
            >
              {/* Icon + Title */}
              <div className="flex items-start justify-between mb-4">
                <div className={`h-12 w-12 rounded-xl ${mod.iconBg} flex items-center justify-center`}>
                  {mod.icon}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>

              {/* Text */}
              <h2 className="text-lg font-semibold mb-0.5">{mod.title}</h2>
              <p className="text-xs font-medium text-muted-foreground/70 uppercase tracking-wider mb-2">
                {mod.subtitle}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {mod.description}
              </p>
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
