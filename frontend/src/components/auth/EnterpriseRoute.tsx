import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

export function EnterpriseRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);

  if (user?.accountType !== 'ENTERPRISE') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
