import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Brain,
  FileText,
  Activity,
  ArrowLeft,
  Mail,
  Building2,
  ScrollText,
  Upload,
  ToggleLeft,
  Flame,
  Database,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/subscriptions', icon: CreditCard, label: 'Subscriptions' },
  { to: '/admin/inquiries', icon: Mail, label: 'Inquiries' },
  { to: '/admin/enterprise', icon: Building2, label: 'Enterprise' },
  { to: '/admin/ai-cost', icon: Brain, label: 'AI Cost' },
  { to: '/admin/ai-usage', icon: Flame, label: 'AI Usage' },
  { to: '/admin/learn-cache', icon: Database, label: 'Learn Cache' },
  { to: '/admin/content', icon: FileText, label: 'Content' },
  { to: '/admin/activity', icon: Activity, label: 'Activity' },
  { to: '/admin/feature-flags', icon: ToggleLeft, label: 'Features' },
  { to: '/admin/audit-logs', icon: ScrollText, label: 'Audit Logs' },
  { to: '/admin/bulk-ops', icon: Upload, label: 'Bulk Ops' },
];

export function AdminLayout() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="w-60 border-r bg-muted/30 p-4 space-y-1 shrink-0">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
            Admin Panel
          </h2>
          <NavLink
            to="/dashboard"
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to App
          </NavLink>
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </aside>
      <div className="flex-1 p-6 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
