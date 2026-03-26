import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Loader2 } from 'lucide-react';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const location = useLocation();
  const hasToken = !!localStorage.getItem('accessToken');

  // Still loading user data — show spinner instead of flashing login page
  if (hasToken && !user && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  // If loadUser hasn't resolved yet but we have a token, wait for it
  if (hasToken && !user && !isLoading) {
    // Token exists but user failed to load — token is stale/invalid
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
