import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { motion } from 'framer-motion';
import { SEO } from '@/components/SEO';
import { NewUserDemos } from '@/components/dashboard/NewUserDemos';
import { TipOfTheDay } from '@/components/dashboard/TipOfTheDay';
import { useIsNewUser } from '@/hooks/useIsNewUser';
import {
  PenTool,
  GraduationCap,
  Swords,
  Route,
  Users,
  ClipboardCheck,
  BarChart3,
  ArrowRight,
  Building2,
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

const ENTERPRISE_MODULES: ModuleCard[] = [
  {
    key: 'design',
    title: 'System Design',
    subtitle: 'Architecture Studio',
    description: 'Design systems from scratch with AI-powered architecture diagrams, database designs, and scaling strategies.',
    icon: <PenTool className="h-6 w-6" />,
    gradient: 'from-violet-500/10 via-blue-500/5 to-transparent',
    iconBg: 'bg-violet-500/10 text-violet-500',
    href: '/design',
  },
  {
    key: 'learn',
    title: 'Learn',
    subtitle: 'Learning Platform',
    description: 'Interactive learning across all engineering topics. Use for team training and career development.',
    icon: <GraduationCap className="h-6 w-6" />,
    gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    iconBg: 'bg-emerald-500/10 text-emerald-500',
    href: '/learn',
    flag: 'learn',
  },
  {
    key: 'interview',
    title: 'Interview Prep',
    subtitle: 'AI Mock Interviews',
    description: 'Practice interviews and prepare for specific companies with AI-powered coaching and feedback.',
    icon: <Swords className="h-6 w-6" />,
    gradient: 'from-orange-500/10 via-amber-500/5 to-transparent',
    iconBg: 'bg-orange-500/10 text-orange-500',
    href: '/interview',
    flag: 'interview',
  },
  {
    key: 'career-paths',
    title: 'Career Paths',
    subtitle: 'Employee Growth',
    description: 'Create and assign structured learning paths for your team. Track progress from junior to senior and beyond.',
    icon: <Route className="h-6 w-6" />,
    gradient: 'from-pink-500/10 via-rose-500/5 to-transparent',
    iconBg: 'bg-pink-500/10 text-pink-500',
    href: '/career-paths',
    flag: 'career_paths',
  },
  {
    key: 'screening',
    title: 'AI Screening',
    subtitle: 'Candidate Pipeline',
    description: 'Upload CVs and let AI conduct first-round interviews tailored to your industry and company standards.',
    icon: <ClipboardCheck className="h-6 w-6" />,
    gradient: 'from-cyan-500/10 via-sky-500/5 to-transparent',
    iconBg: 'bg-cyan-500/10 text-cyan-500',
    href: '/enterprise/screening',
    flag: 'candidate_screening',
  },
  {
    key: 'teams',
    title: 'Team Workspace',
    subtitle: 'Collaboration',
    description: 'Shared designs, whiteboards, comments, and architecture decision records for your team.',
    icon: <Users className="h-6 w-6" />,
    gradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
    iconBg: 'bg-blue-500/10 text-blue-500',
    href: '/teams',
    flag: 'teams',
  },
  {
    key: 'kpi',
    title: 'KPI Dashboard',
    subtitle: 'Team Analytics',
    description: 'Track team skill growth, learning completion rates, interview scores, and identify skill gaps.',
    icon: <BarChart3 className="h-6 w-6" />,
    gradient: 'from-amber-500/10 via-yellow-500/5 to-transparent',
    iconBg: 'bg-amber-500/10 text-amber-500',
    href: '/enterprise/kpi',
    flag: 'kpi_dashboard',
  },
];

export function EnterpriseDashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const { settings: teamSettings } = useTeamSettings();
  const isNewUser = useIsNewUser();

  const visibleModules = ENTERPRISE_MODULES.filter((m) => {
    // Admins bypass feature flag gates so they can preview every module
    if (m.flag && !user?.isAdmin && !isEnabled(m.flag)) return false;
    if (m.key === 'interview' && teamSettings?.hideInterview) return false;
    return true;
  });
  const companyName = user?.companyName || 'Your Company';
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <SEO title="Enterprise Dashboard" description="Your Architecto enterprise dashboard." path="/dashboard" />
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="h-5 w-5 text-purple-500" />
          <span className="text-sm font-medium text-purple-500">{companyName}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-2xl">
          Manage your team's growth, screen candidates, and build better systems together.
        </p>
      </div>

      {isNewUser && <NewUserDemos audience="enterprise" />}
      <TipOfTheDay audience="enterprise" />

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
              <div className="flex items-start justify-between mb-4">
                <div className={`h-12 w-12 rounded-xl ${mod.iconBg} flex items-center justify-center`}>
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
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
