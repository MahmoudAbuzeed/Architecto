import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { MinimalHeader } from './MinimalHeader';
import { ModeBar } from './ModeBar';
import { OutOfCreditsModal } from '@/components/credits/OutOfCreditsModal';
import { SandyLoader } from '@/components/animations/SandyLoader';
import { useAuthStore } from '@/store/auth.store';

/** Pages where the ModeBar should NOT appear (hub has its own cards, admin/profile are utility pages) */
const HIDE_MODEBAR = ['/dashboard', '/admin', '/profile', '/pricing', '/referrals', '/settings', '/onboarding'];

export function Layout() {
  const { isLoading, isAuthenticated } = useAuthStore();
  const { pathname } = useLocation();
  const isHub = pathname === '/dashboard' && isAuthenticated;
  const showModeBar = isAuthenticated && !HIDE_MODEBAR.some((p) => pathname === p || (p !== '/dashboard' && pathname.startsWith(p)));

  return (
    <div className="min-h-screen bg-background">
      {isLoading && <SandyLoader />}
      {isHub ? <MinimalHeader /> : <Navbar />}
      {showModeBar && <ModeBar />}
      <main>
        <Outlet />
      </main>
      <OutOfCreditsModal />
    </div>
  );
}
