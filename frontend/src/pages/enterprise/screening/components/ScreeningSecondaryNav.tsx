import { NavLink } from 'react-router-dom';
import { Users, FileText, Package, Building2, Columns3 } from 'lucide-react';

const TABS = [
  { to: '/enterprise/screening', label: 'Triage', Icon: Users, end: true },
  { to: '/enterprise/screening/board', label: 'Board', Icon: Columns3, end: false },
  { to: '/enterprise/screening/blueprints', label: 'Blueprints', Icon: FileText, end: false },
  { to: '/enterprise/screening/batches', label: 'Batches', Icon: Package, end: false },
  { to: '/enterprise/screening/standards', label: 'Standards', Icon: Building2, end: false },
];

export function ScreeningSecondaryNav() {
  return (
    <nav aria-label="Screening sections" className="flex items-center gap-1 flex-wrap">
      {TABS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            [
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors text-sm font-medium',
              isActive
                ? 'text-primary bg-primary/10 border border-primary/30'
                : 'text-muted-foreground border border-transparent hover:text-foreground hover:bg-muted',
            ].join(' ')
          }
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
