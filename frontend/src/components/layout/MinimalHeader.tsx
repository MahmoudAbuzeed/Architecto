import { Link, useNavigate } from 'react-router-dom';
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
import { LogOut, User, Coins, Shield, Gift, Sun, Moon, Monitor } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { useThemeStore } from '@/store/theme.store';

function formatCredits(credits: number): string {
  const c = Math.max(0, credits);
  if (c >= 1_000_000) return `${(c / 1_000_000).toFixed(2)}M`;
  if (c >= 1_000) return `${(c / 1_000).toFixed(1)}K`;
  return c.toLocaleString();
}

export function MinimalHeader() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  const { theme, setTheme } = useThemeStore();
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const nextTheme = () => {
    const order: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    setTheme(order[(order.indexOf(theme) + 1) % order.length]);
  };

  const credits = Math.max(0, user?.credits ?? 0);
  const isLowCredits = credits > 0 && credits < 10_000;
  const isOutOfCredits = credits <= 0;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 sm:h-16 items-center justify-between px-4 mx-auto max-w-7xl">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg sm:text-xl shrink-0">
          <OjitectoLogo size={40} className="shrink-0" />
          <span>Architecto</span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Credits */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/pricing')}
            className={`gap-1.5 text-xs font-semibold ${isOutOfCredits ? 'text-red-500' : isLowCredits ? 'text-yellow-600' : 'text-muted-foreground'}`}
          >
            <Coins className="h-3.5 w-3.5" />
            {formatCredits(credits)}
          </Button>

          {/* Avatar dropdown */}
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
              <DropdownMenuItem onClick={nextTheme}>
                <ThemeIcon className="mr-2 h-4 w-4" />
                {theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System'} Theme
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
