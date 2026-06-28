import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { isEnterpriseUser } from '@/components/auth/EnterpriseRoute';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  LogOut, User, Coins, CreditCard, Menu, X, Shield, Gift, FileText, Users,
  Sun, Moon, Monitor, ChevronDown,
  PenTool, GraduationCap, Swords, Route, ClipboardCheck, BarChart3,
  Sparkles,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { useThemeStore } from '@/store/theme.store';
import { cn } from '@/lib/utils';

function formatCredits(credits: number): string {
  const c = Math.max(0, credits);
  if (c >= 1_000_000) return `${(c / 1_000_000).toFixed(2)}M`;
  if (c >= 1_000) return `${(c / 1_000).toFixed(1)}K`;
  return c.toLocaleString();
}

// ─── Mode registry ───────────────────────────────────────────────────────────

interface Mode {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  flag?: string;
  // 'enterprise'          → only enterprise accounts
  // 'enterprise-or-team'  → enterprise accounts OR anyone who belongs to a team
  requires?: 'enterprise' | 'enterprise-or-team';
  hideWhen?: 'hideInterview';
  matchPrefixes?: string[];
  // Visually elevate this tab — the flagship destination we want to spotlight.
  highlight?: boolean;
}

const ALL_MODES: Mode[] = [
  { to: '/learn', label: 'Learn', icon: GraduationCap, flag: 'learn', matchPrefixes: ['/learn'], highlight: true },
  { to: '/dashboard', label: 'Design', icon: PenTool, matchPrefixes: ['/design', '/templates', '/gallery'] },
  { to: '/interview', label: 'Interview', icon: Swords, flag: 'interview', hideWhen: 'hideInterview', matchPrefixes: ['/interview', '/company-prep'] },
  { to: '/teams', label: 'Teams', icon: Users, flag: 'teams', requires: 'enterprise-or-team', matchPrefixes: ['/teams'] },
  { to: '/career-paths', label: 'Careers', icon: Route, flag: 'career_paths', matchPrefixes: ['/career-paths'] },
  { to: '/enterprise/screening', label: 'Hiring', icon: ClipboardCheck, flag: 'candidate_screening', requires: 'enterprise', matchPrefixes: ['/enterprise/screening'] },
  { to: '/enterprise/kpi', label: 'KPI', icon: BarChart3, flag: 'kpi_dashboard', requires: 'enterprise', matchPrefixes: ['/enterprise/kpi'] },
];

const MAX_INLINE_MODES = 4;

// All session modes share the `/session/:id` URL, so the active tab can't be
// derived from the path alone — map the session's mode to its owning tab.
const MODE_TO_PATH: Record<string, string> = {
  DESIGN: '/dashboard',
  LEARN: '/learn',
  INTERVIEW: '/interview',
  ANALYZE: '/analyze',
};

function isModeActive(pathname: string, mode: Mode, sessionActiveTo: string | null): boolean {
  // On a `/session/:id` URL the active tab is decided by the session's mode.
  if (sessionActiveTo) return mode.to === sessionActiveTo;
  if (pathname === mode.to) return true;
  return (mode.matchPrefixes ?? []).some((p) => pathname.startsWith(p));
}

// ─── Component ──────────────────────────────────────────────────────────────

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Individual selector keeps the navbar from re-rendering on every store change.
  const sessionMode = useChatStore((s) => s.currentSession?.mode ?? null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const { settings: teamSettings, hasTeams } = useTeamSettings();
  const { theme, setTheme } = useThemeStore();

  const isEnterprise = isEnterpriseUser(user);
  // Show "My Teams" to anyone who actually belongs to a team, not just paying
  // enterprise users — covers team owners on the Team plan, members whose
  // personal plan lapsed, and admins (isAdmin already implies isEnterprise).
  const canSeeTeams = (isEnterprise || hasTeams) && (user?.isAdmin || isFeatureEnabled('teams'));
  // Payments are gated behind the `subscription` flag while we migrate payout
  // providers. Fail-closed for everyone (incl. admins); toggle in admin UI.
  const paymentsEnabled = isFeatureEnabled('subscription');

  const visibleModes = ALL_MODES.filter((m) => {
    if (m.requires === 'enterprise' && !isEnterprise) return false;
    if (m.requires === 'enterprise-or-team' && !isEnterprise && !hasTeams) return false;
    if (m.flag && !isFeatureEnabled(m.flag)) return false;
    if (m.hideWhen && teamSettings?.[m.hideWhen] === true) return false;
    return true;
  });

  // Split inline vs overflow. If we'd only push 1 mode into overflow, keep it inline.
  const needsOverflow = visibleModes.length > MAX_INLINE_MODES + 1;
  const inlineModes = needsOverflow ? visibleModes.slice(0, MAX_INLINE_MODES) : visibleModes;
  const overflowModes = needsOverflow ? visibleModes.slice(MAX_INLINE_MODES) : [];
  const sessionActiveTo = pathname.startsWith('/session/') && sessionMode
    ? MODE_TO_PATH[sessionMode] ?? null
    : null;
  const hasActiveOverflow = overflowModes.some((m) => isModeActive(pathname, m, sessionActiveTo));

  const credits = Math.max(0, user?.credits ?? 0);
  const isLowCredits = credits > 0 && credits < 10_000;
  const isOutOfCredits = credits <= 0;
  // Freemium: credits are a subscriber-only concept. Free users see a quiet
  // "Free · Upgrade" affordance instead of a credit counter.
  const isFreeUser = useIsFreeUser();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const mobileNavigate = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const cycleTheme = () => {
    const order: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    setTheme(order[(order.indexOf(theme) + 1) % order.length]);
  };
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  // Hide on scroll down, show on scroll up (keeps canvas views uncluttered)
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (y < 10) setVisible(true);
      else if (y > lastScrollY.current) setVisible(false);
      else setVisible(true);
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change (React docs: "adjusting state on prop change")
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 transition-transform duration-300',
        visible ? 'translate-y-0' : '-translate-y-full',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        {/* Logo */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="Architecto home"
        >
          <OjitectoLogo size={34} className="shrink-0 transition-transform group-hover:scale-105" />
          <span className="hidden text-lg font-bold tracking-tight sm:inline">Architecto</span>
        </Link>

        {/* Divider + mode tabs (desktop, authenticated only) */}
        {isAuthenticated && (
          <>
            <div className="hidden h-6 w-px bg-border/60 md:block" aria-hidden="true" />
            <nav className="hidden flex-1 items-center gap-0.5 md:flex" aria-label="Main navigation">
              {inlineModes.map((mode) => {
                const active = isModeActive(pathname, mode, sessionActiveTo);
                const Icon = mode.icon;
                return (
                  <NavLink
                    key={mode.to}
                    to={mode.to}
                    className={cn(
                      'relative flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      mode.highlight
                        ? cn(
                            'bg-gradient-to-r from-primary/15 to-primary/5 ring-1 ring-inset ring-primary/30 hover:from-primary/25 hover:to-primary/10 hover:ring-primary/40',
                            active ? 'text-primary' : 'text-primary/90',
                          )
                        : active
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                    )}
                  >
                    <Icon className={cn('h-4 w-4 shrink-0', mode.highlight && 'text-primary')} />
                    <span>{mode.label}</span>
                    {mode.highlight && (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    )}
                    {active && (
                      <span
                        className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-primary"
                        aria-hidden="true"
                      />
                    )}
                  </NavLink>
                );
              })}

              {overflowModes.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className={cn(
                        'relative flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        hasActiveOverflow
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                      )}
                    >
                      <span>More</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                      {hasActiveOverflow && (
                        <span
                          className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-52">
                    {overflowModes.map((mode) => {
                      const active = isModeActive(pathname, mode, sessionActiveTo);
                      const Icon = mode.icon;
                      return (
                        <DropdownMenuItem
                          key={mode.to}
                          onClick={() => navigate(mode.to)}
                          className={cn(active && 'bg-muted/60 text-foreground')}
                        >
                          <Icon className="mr-2 h-4 w-4" />
                          {mode.label}
                          {mode.requires === 'enterprise' && (
                            <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                              ENT
                            </span>
                          )}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </nav>
          </>
        )}

        {/* Right cluster */}
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {isAuthenticated ? (
            <>
              {/* Free users: credits are a subscriber-only concept — show a quiet
                  "Free · Upgrade" affordance. Subscribers: the credits pill. */}
              {isFreeUser ? (
                paymentsEnabled ? (
                  <Link
                    to="/pricing"
                    title="You're on the free plan — upgrade to Pro"
                    className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 sm:px-3 sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span>Upgrade</span>
                  </Link>
                ) : (
                  <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1.5 text-xs font-semibold text-muted-foreground sm:px-3 sm:text-sm">
                    <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span>Free</span>
                  </span>
                )
              ) : paymentsEnabled ? (
                <Link
                  to="/pricing"
                  title={`${credits.toLocaleString()} credits`}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors sm:px-3 sm:text-sm',
                    isOutOfCredits
                      ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                      : isLowCredits
                        ? 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 dark:text-yellow-500'
                        : 'bg-primary/10 text-primary hover:bg-primary/20',
                  )}
                >
                  <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>{formatCredits(credits)}</span>
                </Link>
              ) : (
                <div
                  title={`${credits.toLocaleString()} credits`}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold tabular-nums sm:px-3 sm:text-sm',
                    isOutOfCredits
                      ? 'bg-destructive/10 text-destructive'
                      : isLowCredits
                        ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-500'
                        : 'bg-primary/10 text-primary',
                  )}
                >
                  <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>{formatCredits(credits)}</span>
                </div>
              )}

              {/* Theme toggle (desktop only — mobile has it in the sheet) */}
              <button
                onClick={cycleTheme}
                className="hidden h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground md:inline-flex"
                title={`Theme: ${theme}`}
                aria-label="Toggle theme"
              >
                <ThemeIcon className="h-4 w-4" />
              </button>

              {/* User menu (desktop) */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative hidden h-9 w-9 rounded-full md:inline-flex"
                    aria-label="Account menu"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="flex items-center gap-2 p-2">
                    <div className="flex min-w-0 flex-col space-y-0.5">
                      <p className="truncate text-sm font-medium">{user?.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  {paymentsEnabled && (
                    <DropdownMenuItem onClick={() => navigate('/pricing')}>
                      <Coins className="mr-2 h-4 w-4" />
                      Credits & Pricing
                    </DropdownMenuItem>
                  )}
                  {isFeatureEnabled('referrals') && (
                    <DropdownMenuItem onClick={() => navigate('/referrals')}>
                      <Gift className="mr-2 h-4 w-4" />
                      Referral Program
                    </DropdownMenuItem>
                  )}
                  {canSeeTeams && (
                    <DropdownMenuItem onClick={() => navigate('/teams')}>
                      <Users className="mr-2 h-4 w-4" />
                      My Teams
                    </DropdownMenuItem>
                  )}
                  {user?.isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate('/admin')}>
                        <Shield className="mr-2 h-4 w-4" />
                        Admin Panel
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Mobile menu trigger */}
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link to="/blog">Blog</Link>
              </Button>
              {paymentsEnabled && (
                <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/pricing">
                    <CreditCard className="mr-1.5 h-4 w-4" />
                    Pricing
                  </Link>
                </Button>
              )}
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link to="/login">Log in</Link>
              </Button>
              <Button size="sm" asChild className="hidden sm:inline-flex">
                <Link to="/register">Get Started</Link>
              </Button>

              {/* Mobile menu trigger (unauthenticated) */}
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 sm:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Mobile sheet — authenticated */}
      {mobileMenuOpen && isAuthenticated && (
        <div className="absolute left-0 right-0 top-full z-50 max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border/60 bg-background shadow-lg md:hidden">
          <div className="space-y-1 px-4 py-3">
            {/* User card */}
            <div className="mb-2 flex items-center gap-3 border-b border-border/60 py-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            {/* Workspace section */}
            {visibleModes.length > 0 && (
              <>
                <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  Workspace
                </p>
                {visibleModes.map((mode) => {
                  const active = isModeActive(pathname, mode, sessionActiveTo);
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.to}
                      onClick={() => mobileNavigate(mode.to)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors',
                        mode.highlight
                          ? 'bg-gradient-to-r from-primary/15 to-primary/5 font-medium text-primary ring-1 ring-inset ring-primary/30'
                          : active
                            ? 'bg-primary/10 font-medium text-primary'
                            : 'hover:bg-muted',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {mode.label}
                      {mode.highlight && (
                        <Sparkles className="ml-auto h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      )}
                      {mode.requires === 'enterprise' && (
                        <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                          ENT
                        </span>
                      )}
                    </button>
                  );
                })}
                <div className="my-2 border-t border-border/60" />
              </>
            )}

            {/* Account section */}
            <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Account
            </p>
            <button onClick={() => mobileNavigate('/profile')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
              <User className="h-4 w-4 text-muted-foreground" />
              Profile
            </button>
            {paymentsEnabled && (
              <button onClick={() => mobileNavigate('/pricing')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                Pricing & Credits
              </button>
            )}
            {isFeatureEnabled('referrals') && (
              <button onClick={() => mobileNavigate('/referrals')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
                <Gift className="h-4 w-4 text-muted-foreground" />
                Referral Program
              </button>
            )}
            {canSeeTeams && (
              <button onClick={() => mobileNavigate('/teams')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
                <Users className="h-4 w-4 text-muted-foreground" />
                My Teams
              </button>
            )}
            {user?.isAdmin && (
              <button onClick={() => mobileNavigate('/admin')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
                <Shield className="h-4 w-4 text-muted-foreground" />
                Admin Panel
              </button>
            )}

            <div className="my-2 border-t border-border/60" />

            {/* Theme toggle */}
            <div className="flex items-center justify-between rounded-lg px-2 py-2">
              <span className="text-sm text-muted-foreground">Theme</span>
              <div className="flex items-center gap-0.5 rounded-md border border-border/60 p-0.5">
                {(['light', 'dark', 'system'] as const).map((t) => {
                  const Icon = t === 'light' ? Sun : t === 'dark' ? Moon : Monitor;
                  return (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={cn(
                        'rounded px-2 py-1 transition-colors',
                        theme === t ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
                      )}
                      aria-label={`${t} theme`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-destructive hover:bg-destructive/10">
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      )}

      {/* Mobile sheet — unauthenticated */}
      {mobileMenuOpen && !isAuthenticated && (
        <div className="absolute left-0 right-0 top-full z-50 border-t border-border/60 bg-background shadow-lg sm:hidden">
          <div className="space-y-1 px-4 py-3">
            <button onClick={() => mobileNavigate('/blog')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
              <FileText className="h-4 w-4 text-muted-foreground" />
              Blog
            </button>
            {paymentsEnabled && (
              <button onClick={() => mobileNavigate('/pricing')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                Pricing
              </button>
            )}
            <div className="my-2 border-t border-border/60" />
            <button onClick={() => mobileNavigate('/login')} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-muted">
              <User className="h-4 w-4 text-muted-foreground" />
              Log in
            </button>
            <Button className="mt-2 w-full" onClick={() => mobileNavigate('/register')}>
              Get Started
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
