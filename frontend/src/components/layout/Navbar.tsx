import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useTeamSettings } from '@/hooks/useTeamSettings';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, User, LayoutDashboard, BookTemplate, Globe2, Coins, CreditCard, GraduationCap, ScanSearch, Swords, Users, Trophy, ChevronDown, Sparkles, Menu, X, Activity, Shield } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';

function formatCredits(credits: number): string {
  if (credits >= 1_000_000) {
    return `${(credits / 1_000_000).toFixed(2)}M`;
  }
  if (credits >= 1_000) {
    return `${(credits / 1_000).toFixed(1)}K`;
  }
  return credits.toLocaleString();
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { settings: teamSettings } = useTeamSettings();
  const hideInterview = teamSettings?.hideInterview === true;

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const credits = user?.credits ?? 0;
  const isLowCredits = credits > 0 && credits < 10_000;
  const isOutOfCredits = credits <= 0;

  const mobileNavigate = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 sm:h-16 items-center justify-between px-4 mx-auto max-w-7xl">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg sm:text-xl shrink-0">
          <OjitectoLogo size={40} className="shrink-0" />
          <span className="hidden sm:inline">Architecto</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 sm:gap-2">
          {/* Explore Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <Globe2 className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Explore</span>
                <ChevronDown className="h-3 w-3 ml-0.5 sm:ml-1 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Discover</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link to="/templates" className="cursor-pointer">
                  <BookTemplate className="mr-2 h-4 w-4" />
                  Templates
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/gallery" className="cursor-pointer">
                  <Globe2 className="mr-2 h-4 w-4" />
                  Gallery
                </Link>
              </DropdownMenuItem>
              {isAuthenticated && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/leaderboard" className="cursor-pointer">
                      <Trophy className="mr-2 h-4 w-4" />
                      Leaderboard
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {isAuthenticated ? (
            <>
              {/* Features Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Sparkles className="h-4 w-4 sm:mr-1.5" />
                    <span className="hidden sm:inline">Features</span>
                    <ChevronDown className="h-3 w-3 ml-0.5 sm:ml-1 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuLabel>Modes</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/learn" className="cursor-pointer">
                      <GraduationCap className="mr-2 h-4 w-4" />
                      Learn Mode
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/analyze" className="cursor-pointer">
                      <ScanSearch className="mr-2 h-4 w-4" />
                      Analyze Mode
                    </Link>
                  </DropdownMenuItem>
                  {!hideInterview && (
                    <DropdownMenuItem asChild>
                      <Link to="/interview" className="cursor-pointer">
                        <Swords className="mr-2 h-4 w-4" />
                        Interview Mode
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Collaboration</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link to="/teams" className="cursor-pointer">
                      <Users className="mr-2 h-4 w-4" />
                      Teams
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/cicd" className="cursor-pointer">
                      <Activity className="mr-2 h-4 w-4" />
                      CI/CD
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Pricing */}
              <Button variant="ghost" size="sm" asChild>
                <Link to="/pricing">
                  <CreditCard className="h-4 w-4 mr-1.5" />
                  Pricing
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
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <User className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/pricing')}>
                    <Coins className="mr-2 h-4 w-4" />
                    Credits & Pricing
                  </DropdownMenuItem>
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

                {/* Main nav links */}
                <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-2">Modes</p>
                <button onClick={() => mobileNavigate('/dashboard')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                  Dashboard
                </button>
                <button onClick={() => mobileNavigate('/learn')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                  Learn Mode
                </button>
                <button onClick={() => mobileNavigate('/analyze')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <ScanSearch className="h-4 w-4 text-muted-foreground" />
                  Analyze Mode
                </button>
                {!hideInterview && (
                  <button onClick={() => mobileNavigate('/interview')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                    <Swords className="h-4 w-4 text-muted-foreground" />
                    Interview Mode
                  </button>
                )}

                <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-3">Discover</p>
                <button onClick={() => mobileNavigate('/templates')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <BookTemplate className="h-4 w-4 text-muted-foreground" />
                  Templates
                </button>
                <button onClick={() => mobileNavigate('/gallery')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <Globe2 className="h-4 w-4 text-muted-foreground" />
                  Gallery
                </button>
                <button onClick={() => mobileNavigate('/leaderboard')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <Trophy className="h-4 w-4 text-muted-foreground" />
                  Leaderboard
                </button>

                <p className="text-[10px] uppercase font-semibold text-muted-foreground px-2 pt-3">Collaborate</p>
                <button onClick={() => mobileNavigate('/teams')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  Teams
                </button>
                <button onClick={() => mobileNavigate('/cicd')} className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg hover:bg-muted text-sm">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  CI/CD
                </button>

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
