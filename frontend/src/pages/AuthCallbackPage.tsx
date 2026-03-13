import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';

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
      const pendingRef = localStorage.getItem('pendingReferralCode');
      localStorage.removeItem('pendingReferralCode');

      const finalize = async () => {
        if (pendingRef) {
          try {
            await api.post('/auth/referral/apply', { referralCode: pendingRef });
          } catch {
            // Referral may already be applied or invalid — non-fatal
          }
        }
        await loadUser();
        navigate(returnTo, { replace: true });
      };
      finalize();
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
