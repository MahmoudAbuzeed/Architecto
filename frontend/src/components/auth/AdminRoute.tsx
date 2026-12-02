import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { tokenStorage } from '@/lib/tokenStorage';

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const location = useLocation();
  const hasToken = !!tokenStorage.getAccessToken();

  // A reload of an /admin URL has a token before the profile arrives; wait for
  // it rather than sending the admin to /dashboard for not being an admin yet.
  if (hasToken && !user && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (!user.isAdmin) {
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
