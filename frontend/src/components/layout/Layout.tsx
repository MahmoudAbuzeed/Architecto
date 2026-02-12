import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { OutOfCreditsModal } from '@/components/credits/OutOfCreditsModal';

export function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <OutOfCreditsModal />
    </div>
  );
}
