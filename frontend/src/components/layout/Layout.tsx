import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { ModeBar } from './ModeBar';
import { OutOfCreditsModal } from '@/components/credits/OutOfCreditsModal';
import { SandyLoader } from '@/components/animations/SandyLoader';
import { useAuthStore } from '@/store/auth.store';

export function Layout() {
  const { isLoading, isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-background">
      {isLoading && <SandyLoader />}
      <Navbar />
      {isAuthenticated && <ModeBar />}
      <main>
        <Outlet />
      </main>
      <OutOfCreditsModal />
    </div>
  );
}
