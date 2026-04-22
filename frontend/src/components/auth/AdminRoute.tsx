import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ redirectTo: location.pathname }} />;
  }

  if (!user?.isAdmin) {
    return (
      <Navigate
        to="/dashboard"
        replace
        state={{ accessDenied: 'Admin area is restricted. You were sent back to your dashboard.' }}
      />
    );
  }

  return <>{children}</>;
}
