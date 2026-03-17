import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { MinimalHeader } from './MinimalHeader';
import { OutOfCreditsModal } from '@/components/credits/OutOfCreditsModal';
import { SandyLoader } from '@/components/animations/SandyLoader';
import { useAuthStore } from '@/store/auth.store';

export function Layout() {
  const { isLoading, isAuthenticated } = useAuthStore();
  const { pathname } = useLocation();
  const isHub = pathname === '/dashboard' && isAuthenticated;

  return (
    <div className="min-h-screen bg-background">
      {isLoading && <SandyLoader />}
      {isHub ? <MinimalHeader /> : <Navbar />}
      <main>
        <Outlet />
      </main>
      <OutOfCreditsModal />
    </div>
  );
}
