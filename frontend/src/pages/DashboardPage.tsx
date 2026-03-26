import { useAuthStore } from '@/store/auth.store';
import { isEnterpriseUser } from '@/components/auth/EnterpriseRoute';
import { SoloDashboardPage } from './SoloDashboardPage';
import { EnterpriseDashboardPage } from './EnterpriseDashboardPage';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  if (isEnterpriseUser(user)) {
    return <EnterpriseDashboardPage />;
  }

  return <SoloDashboardPage />;
}
