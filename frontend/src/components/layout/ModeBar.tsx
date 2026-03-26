import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { isEnterpriseUser } from '@/components/auth/EnterpriseRoute';
import { PenTool, GraduationCap, Swords, Users, Route, ClipboardCheck, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Mode {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  flag?: string;
  /** If true, only shown for ENTERPRISE accounts */
  enterprise?: boolean;
  /** Setting key that hides this mode when true */
  hideWhen?: 'hideInterview';
  /** Match these path prefixes for active state (beyond exact match) */
  matchPrefixes?: string[];
}

const ALL_MODES: Mode[] = [
  { to: '/dashboard', label: 'Design', icon: PenTool, matchPrefixes: ['/design', '/session/', '/templates', '/gallery'] },
  { to: '/learn', label: 'Learn', icon: GraduationCap, flag: 'learn', matchPrefixes: ['/learn'] },
  { to: '/interview', label: 'Interview', icon: Swords, flag: 'interview', hideWhen: 'hideInterview', matchPrefixes: ['/interview', '/company-prep'] },
  { to: '/teams', label: 'Teams', icon: Users, flag: 'teams', enterprise: true, matchPrefixes: ['/teams'] },
  { to: '/career-paths', label: 'Careers', icon: Route, flag: 'career_paths', enterprise: true, matchPrefixes: ['/career-paths'] },
  { to: '/enterprise/screening', label: 'Screening', icon: ClipboardCheck, flag: 'candidate_screening', enterprise: true, matchPrefixes: ['/enterprise/screening'] },
  { to: '/enterprise/kpi', label: 'KPI', icon: BarChart3, flag: 'kpi_dashboard', enterprise: true, matchPrefixes: ['/enterprise/kpi'] },
];

export function ModeBar() {
  const user = useAuthStore((s) => s.user);
  const { settings: teamSettings } = useTeamSettings();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const { pathname } = useLocation();

  const isEnterprise = isEnterpriseUser(user);

  const visibleModes = ALL_MODES.filter((m) => {
    if (m.enterprise && !isEnterprise) return false;
    if (m.flag && !isFeatureEnabled(m.flag)) return false;
    if (m.hideWhen && teamSettings?.[m.hideWhen] === true) return false;
    return true;
  });

  return (
    <nav className="sticky top-14 sm:top-16 z-40 w-full border-b bg-muted/30 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="flex gap-0.5 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {visibleModes.map(({ to, label, icon: Icon, matchPrefixes }) => {
            const isActive = pathname === to || (matchPrefixes ?? []).some((p) => pathname.startsWith(p));

            return (
              <NavLink
                key={to}
                to={to}
                className={cn(
                  'flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors shrink-0',
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
