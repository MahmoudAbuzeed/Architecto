import { NavLink } from 'react-router-dom';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { PenTool, GraduationCap, ScanSearch, Swords } from 'lucide-react';
import { cn } from '@/lib/utils';

const modes = [
  { to: '/dashboard', label: 'Design', icon: PenTool, flag: null as string | null },
  { to: '/learn', label: 'Learn', icon: GraduationCap, flag: 'learn' },
  { to: '/analyze', label: 'Analyze', icon: ScanSearch, flag: 'analyze' },
  { to: '/interview', label: 'Interview', icon: Swords, flag: 'interview' },
];

export function ModeBar() {
  const { settings: teamSettings } = useTeamSettings();
  const hideInterview = teamSettings?.hideInterview === true;
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);

  const visibleModes = modes.filter((m) => {
    if (m.to === '/interview' && hideInterview) return false;
    if (m.flag && !isFeatureEnabled(m.flag)) return false;
    return true;
  });

  return (
    <nav className="sticky top-14 sm:top-16 z-40 w-full border-b bg-muted/30 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="flex gap-0.5 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {visibleModes.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors shrink-0',
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
