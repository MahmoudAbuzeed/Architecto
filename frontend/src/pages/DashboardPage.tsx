import { useAuthStore } from '@/store/auth.store';
import { SoloDashboardPage } from './SoloDashboardPage';
import { EnterpriseDashboardPage } from './EnterpriseDashboardPage';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  if (user?.accountType === 'ENTERPRISE') {
    return <EnterpriseDashboardPage />;
  }

  return <SoloDashboardPage />;
}
