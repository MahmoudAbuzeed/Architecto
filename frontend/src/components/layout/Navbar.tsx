import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, User, LayoutDashboard, BookTemplate, Globe2, Coins, CreditCard, GraduationCap, ScanSearch, Swords, Users, Trophy, Menu, X, Activity, Shield, Route, PenTool, ChevronDown, Gift } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';

function formatCredits(credits: number): string {
  const c = Math.max(0, credits);
  if (c >= 1_000_000) return `${(c / 1_000_000).toFixed(2)}M`;
  if (c >= 1_000) return `${(c / 1_000).toFixed(1)}K`;
  return c.toLocaleString();
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { settings: teamSettings } = useTeamSettings();
  const hideInterview = teamSettings?.hideInterview === true;
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);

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
      if (currentY < 10) {
        setVisible(true);
      } else if (currentY > lastScrollY.current) {
        setVisible(false); // scrolling down
      } else {
        setVisible(true); // scrolling up
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300 ${visible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="container flex h-14 sm:h-16 items-center justify-between px-4 mx-auto max-w-7xl">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg sm:text-xl shrink-0">
          <OjitectoLogo size={40} className="shrink-0" />
          <span className="hidden sm:inline">Architecto</span>
        </Link>

        {/* Desktop Navigation — modes + dropdown (Template Gallery, CI/CD, Analyze) + rest */}
        <nav className="hidden md:flex items-center gap-1">
          {isAuthenticated ? (
            <>
              {/* Main modes: Design, Learn, Interview */}
              <Button variant="ghost" size="sm" asChild>
                <NavLink to="/dashboard" className={({ isActive }) => `gap-1.5 ${isActive ? 'text-primary font-medium' : ''}`}>
                  <PenTool className="h-4 w-4" />
                  <span className="hidden lg:inline">Design</span>
                </NavLink>
              </Button>
              {isFeatureEnabled('learn') && (
                <Button variant="ghost" size="sm" asChild>
                  <NavLink to="/learn" className={({ isActive }) => `gap-1.5 ${isActive ? 'text-primary font-medium' : ''}`}>
                    <GraduationCap className="h-4 w-4" />
                    <span className="hidden lg:inline">Learn</span>
                  </NavLink>
                </Button>
              )}
              {isFeatureEnabled('career_paths') && (
                <Button variant="ghost" size="sm" asChild>
                  <NavLink to="/career-paths" className={({ isActive }) => `gap-1.5 ${isActive ? 'text-primary font-medium' : ''}`}>
                    <Route className="h-4 w-4" />
                    <span className="hidden lg:inline">Paths</span>
                  </NavLink>
                </Button>
              )}
              {isFeatureEnabled('interview') && !hideInterview && (
                <Button variant="ghost" size="sm" asChild>
                  <NavLink to="/interview" className={({ isActive }) => `gap-1.5 ${isActive ? 'text-primary font-medium' : ''}`}>
                    <Swords className="h-4 w-4" />
                    <span className="hidden lg:inline">Interview</span>
                  </NavLink>
                </Button>
              )}
              {/* Dropdown: Template, Gallery, CI/CD, Analyze */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <ChevronDown className="h-4 w-4" />
                    <span className="hidden lg:inline">More</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  {isFeatureEnabled('templates') && (
                    <DropdownMenuItem asChild>
                      <Link to="/templates" className="flex items-center gap-2 cursor-pointer">
                        <BookTemplate className="h-4 w-4" />
                        Template
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {isFeatureEnabled('gallery') && (
                    <DropdownMenuItem asChild>
                      <Link to="/gallery" className="flex items-center gap-2 cursor-pointer">
                        <Globe2 className="h-4 w-4" />
                        Gallery
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {isFeatureEnabled('cicd') && (
                    <DropdownMenuItem asChild>
                      <Link to="/cicd" className="flex items-center gap-2 cursor-pointer">
                        <Activity className="h-4 w-4" />
                        CI/CD
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {isFeatureEnabled('analyze') && (
                    <DropdownMenuItem asChild>
                      <Link to="/analyze" className="flex items-center gap-2 cursor-pointer">
                        <ScanSearch className="h-4 w-4" />
                        Analyze
                      </Link>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="w-px h-6 bg-border mx-0.5" />
              {isFeatureEnabled('leaderboard') && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/leaderboard" className="gap-1.5">
                    <Trophy className="h-4 w-4" />
                    <span className="hidden lg:inline">Leaderboard</span>
                  </Link>
                </Button>
              )}
              {isFeatureEnabled('teams') && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/teams" className="gap-1.5">
                    <Users className="h-4 w-4" />
                    <span className="hidden lg:inline">Teams</span>
                  </Link>
                </Button>
              )}
              <div className="w-px h-6 bg-border mx-0.5" />
              <Button variant="ghost" size="sm" asChild>
                <Link to="/pricing" className="gap-1.5">
                  <CreditCard className="h-4 w-4" />
                  <span className="hidden lg:inline">Pricing</span>
                </Link>
              </Button>

              {/* Credits Badge */}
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
                  <Button
                    variant="ghost"
                    className="relative h-9 w-9 rounded-full"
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
                    <div className="flex flex-col space-y-1 min-w-0">
                      <p className="text-sm font-medium truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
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
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </div>

                {/* Modes: Design, Learn, Paths, Interview */}
                <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-2">Modes</p>
                <button onClick={() => mobileNavigate('/dashboard')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <PenTool className="h-4 w-4 text-muted-foreground" />
                  Design
                </button>
                {isFeatureEnabled('learn') && (
                  <button onClick={() => mobileNavigate('/learn')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    Learn
                  </button>
                )}
                {isFeatureEnabled('career_paths') && (
                  <button onClick={() => mobileNavigate('/career-paths')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Route className="h-4 w-4 text-muted-foreground" />
                    Paths
                  </button>
                )}
                {isFeatureEnabled('interview') && !hideInterview && (
                  <button onClick={() => mobileNavigate('/interview')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Swords className="h-4 w-4 text-muted-foreground" />
                    Interview
                  </button>
                )}

                <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-3">More</p>
                {isFeatureEnabled('templates') && (
                  <button onClick={() => mobileNavigate('/templates')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <BookTemplate className="h-4 w-4 text-muted-foreground" />
                    Template
                  </button>
                )}
                {isFeatureEnabled('gallery') && (
                  <button onClick={() => mobileNavigate('/gallery')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Globe2 className="h-4 w-4 text-muted-foreground" />
                    Gallery
                  </button>
                )}
                {isFeatureEnabled('cicd') && (
                  <button onClick={() => mobileNavigate('/cicd')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                    CI/CD
                  </button>
                )}
                {isFeatureEnabled('analyze') && (
                  <button onClick={() => mobileNavigate('/analyze')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <ScanSearch className="h-4 w-4 text-muted-foreground" />
                    Analyze
                  </button>
                )}

                <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-3">Discover</p>
                {isFeatureEnabled('leaderboard') && (
                  <button onClick={() => mobileNavigate('/leaderboard')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    Leaderboard
                  </button>
                )}
                {isFeatureEnabled('teams') && (
                  <button onClick={() => mobileNavigate('/teams')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    Teams
                  </button>
                )}

                <div className="border-t my-2" />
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
                <button onClick={() => mobileNavigate('/templates')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <BookTemplate className="h-4 w-4 text-muted-foreground" />
                  Templates
                </button>
                <button onClick={() => mobileNavigate('/gallery')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <Globe2 className="h-4 w-4 text-muted-foreground" />
                  Gallery
                </button>
                <button onClick={() => mobileNavigate('/blog')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <BookTemplate className="h-4 w-4 text-muted-foreground" />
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
