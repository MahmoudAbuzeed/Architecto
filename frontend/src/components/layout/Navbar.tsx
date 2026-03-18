import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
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
  LogOut, User, LayoutDashboard, BookTemplate, Globe2, Coins, CreditCard,
  GraduationCap, ScanSearch, Swords, Users, Trophy, Menu, X, Shield,
  Route, PenTool, Gift, BarChart3, Zap, Target, FileText,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';

function formatCredits(credits: number): string {
  const c = Math.max(0, credits);
  if (c >= 1_000_000) return `${(c / 1_000_000).toFixed(2)}M`;
  if (c >= 1_000) return `${(c / 1_000).toFixed(1)}K`;
  return c.toLocaleString();
}

// ─── Module detection from URL ──────────────────────────────────────────────

type ModuleType = 'design' | 'learn' | 'interview' | 'analyze' | 'teams' | 'other';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  flag?: string;
}

function detectModule(pathname: string): ModuleType {
  if (pathname.startsWith('/design') || pathname.startsWith('/session/') || pathname.startsWith('/templates') || pathname.startsWith('/gallery')) return 'design';
  if (pathname.startsWith('/learn') || pathname.startsWith('/career-paths')) return 'learn';
  if (pathname.startsWith('/interview')) return 'interview';
  if (pathname.startsWith('/analyze')) return 'analyze';
  if (pathname.startsWith('/teams')) return 'teams';
  return 'other';
}

const MODULE_LABELS: Record<ModuleType, string> = {
  design: 'Design',
  learn: 'Learn',
  interview: 'Interview',
  analyze: 'Analyze',
  teams: 'Teams',
  other: '',
};

const MODULE_NAV: Record<ModuleType, NavItem[]> = {
  design: [
    { label: 'My Designs', to: '/design', icon: <PenTool className="h-4 w-4" /> },
    { label: 'Templates', to: '/templates', icon: <BookTemplate className="h-4 w-4" />, flag: 'templates' },
    { label: 'Gallery', to: '/gallery', icon: <Globe2 className="h-4 w-4" />, flag: 'gallery' },
  ],
  learn: [
    { label: 'Topics', to: '/learn', icon: <GraduationCap className="h-4 w-4" /> },
    { label: 'Daily Challenges', to: '/learn/daily', icon: <Zap className="h-4 w-4" />, flag: 'daily_challenges' },
    { label: 'Progress', to: '/learn/progress', icon: <BarChart3 className="h-4 w-4" /> },
    { label: 'Career Paths', to: '/career-paths', icon: <Route className="h-4 w-4" />, flag: 'career_paths' },
    { label: 'Leaderboard', to: '/leaderboard', icon: <Trophy className="h-4 w-4" />, flag: 'leaderboard' },
  ],
  interview: [
    { label: 'Practice', to: '/interview', icon: <Swords className="h-4 w-4" /> },
    { label: 'Mock Interview', to: '/interview/mock', icon: <Target className="h-4 w-4" /> },
  ],
  analyze: [
    { label: 'New Analysis', to: '/analyze', icon: <ScanSearch className="h-4 w-4" /> },
  ],
  teams: [
    { label: 'My Teams', to: '/teams', icon: <Users className="h-4 w-4" /> },
  ],
  other: [],
};

// ─── Component ──────────────────────────────────────────────────────────────

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);

  const currentModule = detectModule(pathname);
  const moduleLabel = MODULE_LABELS[currentModule];
  const moduleNav = MODULE_NAV[currentModule].filter((item) => !item.flag || isFeatureEnabled(item.flag));

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const credits = Math.max(0, user?.credits ?? 0);
  const isLowCredits = credits > 0 && credits < 10_000;
  const isOutOfCredits = credits <= 0;

  const mobileNavigate = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  // Hide on scroll down, show on scroll up
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 10) setVisible(true);
      else if (currentY > lastScrollY.current) setVisible(false);
      else setVisible(true);
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300 ${visible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="container flex h-14 sm:h-16 items-center justify-between px-4 mx-auto max-w-7xl">
        {/* Left: Logo → Hub + Module label */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 font-bold text-lg sm:text-xl">
            <OjitectoLogo size={36} className="shrink-0" />
            <span className="hidden sm:inline">Architecto</span>
          </Link>
          {isAuthenticated && (
            <>
              <span className="text-muted-foreground/40 text-lg hidden sm:inline">/</span>
              {moduleLabel ? (
                <>
                  <Link to="/dashboard" className="text-muted-foreground/50 hover:text-primary transition-colors hidden sm:inline" title="Back to Home">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                  </Link>
                  <span className="text-sm font-semibold text-muted-foreground hidden sm:inline">{moduleLabel}</span>
                </>
              ) : (
                <span className="text-sm font-semibold text-muted-foreground hidden sm:inline">Home</span>
              )}
            </>
          )}
        </div>

        {/* Desktop: Module-specific nav */}
        <nav className="hidden md:flex items-center gap-1">
          {isAuthenticated ? (
            <>
              {moduleNav.map((item) => (
                <Button key={item.to} variant="ghost" size="sm" asChild>
                  <NavLink
                    to={item.to}
                    end={item.to === '/design' || item.to === '/learn' || item.to === '/interview' || item.to === '/analyze' || item.to === '/teams'}
                    className={({ isActive }) => `gap-1.5 ${isActive ? 'text-primary font-medium' : ''}`}
                  >
                    {item.icon}
                    <span className="hidden lg:inline">{item.label}</span>
                  </NavLink>
                </Button>
              ))}

              <div className="w-px h-6 bg-border mx-1" />

              {/* Credits */}
              <Link
                to="/pricing"
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  isOutOfCredits
                    ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                    : isLowCredits
                      ? 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20'
                      : 'bg-primary/10 text-primary hover:bg-primary/20'
                }`}
              >
                <Coins className="h-4 w-4" />
                <span>{formatCredits(credits)}</span>
              </Link>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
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
                    <div className="flex flex-col space-y-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Home
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/pricing')}>
                    <Coins className="mr-2 h-4 w-4" />
                    Credits & Pricing
                  </DropdownMenuItem>
                  {isFeatureEnabled('referrals') && (
                    <DropdownMenuItem onClick={() => navigate('/referrals')}>
                      <Gift className="mr-2 h-4 w-4" />
                      Referral Program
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
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/blog">Blog</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/pricing">
                  <CreditCard className="h-4 w-4 mr-1.5" />
                  Pricing
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">Log in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </nav>

        {/* Mobile: Credits + Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          {isAuthenticated && (
            <Link
              to="/pricing"
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                isOutOfCredits
                  ? 'bg-destructive/10 text-destructive'
                  : isLowCredits
                    ? 'bg-yellow-500/10 text-yellow-600'
                    : 'bg-primary/10 text-primary'
              }`}
            >
              <Coins className="h-3.5 w-3.5" />
              <span>{formatCredits(credits)}</span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background absolute left-0 right-0 top-full shadow-lg max-h-[calc(100vh-3.5rem)] overflow-y-auto z-50">
          <div className="px-4 py-3 space-y-1">
            {isAuthenticated ? (
              <>
                {/* User info */}
                <div className="flex items-center gap-3 py-3 border-b mb-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </div>

                {/* Module links */}
                {moduleNav.length > 0 && (
                  <>
                    <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-2">{moduleLabel}</p>
                    {moduleNav.map((item) => (
                      <button key={item.to} onClick={() => mobileNavigate(item.to)} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                        <span className="text-muted-foreground">{item.icon}</span>
                        {item.label}
                      </button>
                    ))}
                  </>
                )}

                <div className="border-t my-2" />
                <button onClick={() => mobileNavigate('/dashboard')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                  Home
                </button>
                <button onClick={() => mobileNavigate('/profile')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  Profile
                </button>
                <button onClick={() => mobileNavigate('/pricing')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  Pricing & Credits
                </button>
                {user?.isAdmin && (
                  <button onClick={() => mobileNavigate('/admin')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    Admin Panel
                  </button>
                )}
                <button onClick={handleLogout} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm text-destructive">
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <button onClick={() => mobileNavigate('/blog')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  Blog
                </button>
                <button onClick={() => mobileNavigate('/pricing')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  Pricing
                </button>
                <div className="border-t my-2" />
                <button onClick={() => mobileNavigate('/login')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  Log in
                </button>
                <Button className="w-full mt-2" onClick={() => mobileNavigate('/register')}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
