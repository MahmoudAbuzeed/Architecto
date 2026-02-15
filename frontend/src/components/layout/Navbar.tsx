import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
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
import { LogOut, User, LayoutDashboard, BookTemplate, Globe2, Coins, CreditCard, GraduationCap, ScanSearch, Swords, Users, Trophy, ChevronDown, Sparkles } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';

function formatCredits(credits: number): string {
  if (credits >= 1_000_000) {
    return `${(credits / 1_000_000).toFixed(1)}M`;
  }
  if (credits >= 1_000) {
    return `${(credits / 1_000).toFixed(1)}K`;
  }
  return String(credits);
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const credits = user?.credits ?? 0;
  const isLowCredits = credits > 0 && credits < 10_000;
  const isOutOfCredits = credits <= 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto max-w-7xl">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <OjitectoLogo size={28} className="shrink-0" />
          <span>Architecto</span>
        </Link>

        <nav className="flex items-center gap-2">
          {/* Explore Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <Globe2 className="h-4 w-4 mr-1.5" />
                Explore
                <ChevronDown className="h-3 w-3 ml-1 opacity-50" />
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
                    <Sparkles className="h-4 w-4 mr-1.5" />
                    Features
                    <ChevronDown className="h-3 w-3 ml-1 opacity-50" />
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
                  <DropdownMenuItem asChild>
                    <Link to="/interview" className="cursor-pointer">
                      <Swords className="mr-2 h-4 w-4" />
                      Interview Mode
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Collaboration</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link to="/teams" className="cursor-pointer">
                      <Users className="mr-2 h-4 w-4" />
                      Teams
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
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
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
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">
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
              <Button variant="ghost" asChild>
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
