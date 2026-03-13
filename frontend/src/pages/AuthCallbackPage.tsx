import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Loader2 } from 'lucide-react';

export function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const loadUser = useAuthStore((s) => s.loadUser);

  useEffect(() => {
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');

    if (accessToken && refreshToken) {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      const returnTo = localStorage.getItem('authReturnTo') || '/dashboard';
      localStorage.removeItem('authReturnTo');
      loadUser().then(() => navigate(returnTo, { replace: true }));
    } else {
      navigate('/login', { replace: true });
    }
  }, [params, navigate, loadUser]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] gap-3">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <span className="text-sm text-muted-foreground">Signing you in...</span>
    </div>
  );
}
