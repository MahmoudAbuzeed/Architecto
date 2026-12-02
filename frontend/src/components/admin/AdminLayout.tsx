import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, ChevronsLeft, ChevronsRight, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ADMIN_NAV, AdminCommandPalette, NAV_GROUPS } from './AdminCommandPalette';

const COMPACT_KEY = 'admin-sidebar-compact';

export function AdminLayout() {
  const [compact, setCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(COMPACT_KEY) === '1';
  });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem(COMPACT_KEY, compact ? '1' : '0');
  }, [compact]);

  // Cmd+K listener
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const groups = useMemo(
    () =>
      NAV_GROUPS.map((g) => ({ name: g, items: ADMIN_NAV.filter((n) => n.group === g) })),
    [],
  );

  // The deepest match wins, so /admin/lamma/users names Players, not Lamma Overview.
  const activeItem = ADMIN_NAV.filter((item) => {
    if (item.to === '/admin') return location.pathname === '/admin';
    return location.pathname === item.to || location.pathname.startsWith(item.to + '/');
  }).sort((a, b) => b.to.length - a.to.length)[0];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside
        className={cn(
          'border-r bg-sidebar text-sidebar-foreground shrink-0 transition-[width] duration-200 ease-out',
          compact ? 'w-16' : 'w-64',
        )}
      >
        <div className={cn('flex flex-col h-full', compact ? 'px-2 py-3' : 'p-4')}>
          {/* Top: branding + back-to-app */}
          <div className={cn('mb-4', compact && 'mb-3')}>
            {!compact ? (
              <>
                <div className="flex items-center justify-between mb-2 px-1">
                  <h2 className="text-sm font-semibold">Admin</h2>
                  <button
                    type="button"
                    onClick={() => setCompact(true)}
                    className="text-muted-foreground hover:text-foreground"
                    title="Collapse sidebar"
                  >
                    <ChevronsLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
                <NavLink
                  to="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Back to App
                </NavLink>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setCompact(false)}
                className="w-full flex justify-center text-muted-foreground hover:text-foreground py-1"
                title="Expand sidebar"
              >
                <ChevronsRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Search trigger */}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'mb-4 flex items-center gap-2 rounded-md border border-border bg-background hover:bg-muted transition-colors text-muted-foreground',
              compact ? 'justify-center h-9 w-12 mx-auto' : 'px-3 py-2 text-sm',
            )}
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            {!compact && (
              <>
                <span className="flex-1 text-left">Search</span>
                <span className="text-xs text-muted-foreground/70">⌘K</span>
              </>
            )}
          </button>

          {/* Nav groups */}
          <nav className="flex-1 overflow-y-auto -mx-1 px-1 space-y-4">
            {groups.map((group) => (
              <div key={group.name} className="space-y-0.5">
                {!compact && (
                  <div className="px-3 pb-1.5 text-xs font-medium text-muted-foreground">
                    {group.name}
                  </div>
                )}
                {compact && (
                  <div className="border-t border-border mx-2 mb-2 first:border-t-0 first:mb-0" />
                )}
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end ?? item.to === '/admin'}
                    title={compact ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center rounded-md text-sm font-medium transition-colors',
                        compact
                          ? 'justify-center h-9 w-12 mx-auto'
                          : 'gap-2.5 px-3 py-1.5',
                        isActive
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      )
                    }
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {activeItem && (
          <div className="flex items-center gap-2 px-6 py-2 border-b border-border bg-background/50 backdrop-blur-sm text-xs text-muted-foreground">
            <span>Admin</span>
            <span className="text-muted-foreground/40">/</span>
            <span>{activeItem.group}</span>
            <span className="text-muted-foreground/40">/</span>
            <span className="text-foreground font-medium">{activeItem.label}</span>
          </div>
        )}
        <div className="flex-1 p-6 overflow-auto">
          <Outlet />
        </div>
      </div>

      <AdminCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
