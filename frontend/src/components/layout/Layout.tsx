import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { AiStatusBanner } from './AiStatusBanner';
import { OutOfCreditsModal } from '@/components/credits/OutOfCreditsModal';
import { UpgradeToProModal } from '@/components/credits/UpgradeToProModal';
import { DesignValueRevealModal } from '@/components/credits/DesignValueRevealModal';
import { ProTipWidget } from '@/components/credits/ProTipWidget';
import { WelcomeModal } from '@/components/auth/WelcomeModal';
import { SandyLoader } from '@/components/animations/SandyLoader';
import { Toaster } from '@/components/ui/sonner';
import { useAuthStore } from '@/store/auth.store';

export function Layout() {
  const { isLoading } = useAuthStore();

  return (
    <div className="min-h-screen bg-background">
      {isLoading && <SandyLoader />}
      <Navbar />
      <AiStatusBanner />
      <main>
        <Outlet />
      </main>
      <OutOfCreditsModal />
      <UpgradeToProModal />
      <DesignValueRevealModal />
      <ProTipWidget />
      <WelcomeModal />
      <Toaster />
    </div>
  );
}
