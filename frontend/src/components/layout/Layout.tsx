import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { AiStatusBanner } from './AiStatusBanner';
import { OutOfCreditsModal } from '@/components/credits/OutOfCreditsModal';
import { UpgradeToProModal } from '@/components/credits/UpgradeToProModal';
import { DesignValueRevealModal } from '@/components/credits/DesignValueRevealModal';
import { ProTipWidget } from '@/components/credits/ProTipWidget';
import { WelcomeModal } from '@/components/auth/WelcomeModal';
import { SandyLoader } from '@/components/animations/SandyLoader';
import { Toaster } from '@/components/ui/sonner';
import { useAuthStore } from '@/store/auth.store';

// Authenticated / interactive app routes where the marketing footer would be
// out of place (full-height workspaces, dashboards, admin). The footer shows on
// every other (public/marketing/legal) route so those pages stay consistent.
const APP_ROUTE_PREFIXES = [
  '/dashboard',
  '/design',
  '/session',
  '/learn',
  '/interview',
  '/mock',
  '/teams',
  '/career-paths',
  '/company-prep',
  '/enterprise',
  '/admin',
  '/profile',
  '/referrals',
  '/settings',
  '/onboarding',
  '/leaderboard',
];

function isAppRoute(pathname: string): boolean {
  return APP_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function Layout() {
  const { isLoading } = useAuthStore();
  const { pathname } = useLocation();
  const showFooter = !isAppRoute(pathname);

  return (
    <div className="min-h-screen bg-background">
      {isLoading && <SandyLoader />}
      <Navbar />
      <AiStatusBanner />
      <main>
        <Outlet />
      </main>
      {showFooter && <Footer />}
      <OutOfCreditsModal />
      <UpgradeToProModal />
      <DesignValueRevealModal />
      <ProTipWidget />
      <WelcomeModal />
      <Toaster />
    </div>
  );
}
