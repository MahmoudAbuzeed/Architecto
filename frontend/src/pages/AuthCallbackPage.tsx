import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Loader2 } from 'lucide-react';
import api from '@/services/api';
import { tokenStorage } from '@/lib/tokenStorage';

export function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const loadUser = useAuthStore((s) => s.loadUser);

  useEffect(() => {
    const code = params.get('code');
    const isNewUser = params.get('newUser') === '1';

    // Optional post-login destination (e.g. the mobile app sends ?next=/pricing
    // so the handoff lands the user straight on checkout). Only accept a
    // same-origin relative path — a single leading '/' that isn't '//' or '/\'
    // (which browsers treat as protocol-relative → open redirect).
    const rawNext = params.get('next');
    const safeNext = rawNext && /^\/(?![/\\])/.test(rawNext) ? rawNext : null;

    // Legacy support: direct token params (remove after migration)
    const legacyAccessToken = params.get('accessToken');
    const legacyRefreshToken = params.get('refreshToken');

    const finalize = async (accessToken: string, refreshToken: string) => {
      tokenStorage.setTokens(accessToken, refreshToken);

      // Clear tokens from URL immediately to prevent leaking via history/referrer
      window.history.replaceState({}, '', '/auth/callback');

      const returnTo =
        safeNext || localStorage.getItem('authReturnTo') || '/dashboard';
      localStorage.removeItem('authReturnTo');
      const pendingRef = localStorage.getItem('pendingReferralCode');
      localStorage.removeItem('pendingReferralCode');

      if (pendingRef) {
        try {
          await api.post('/auth/referral/apply', { referralCode: pendingRef });
        } catch {
          // Referral may already be applied or invalid — non-fatal
        }
      }
      await loadUser();
      if (isNewUser) {
        // New OAuth users are greeted by the onboarding flow — skip the welcome
        // modal here to avoid a double-greeting.
        navigate('/onboarding/track', { replace: true });
      } else {
        useAuthStore.getState().showWelcome('login');
        navigate(returnTo, { replace: true });
      }
    };

    if (code) {
      // Exchange the short-lived code for tokens (secure: code is one-time use)
      api
        .post('/auth/oauth/exchange', { code })
        .then(({ data }) => {
          finalize(data.accessToken, data.refreshToken);
        })
        .catch(() => {
          // Code expired or already used (e.g. the app backgrounded before the
          // browser opened). Send them to login, but keep the destination so a
          // manual sign-in still lands where the handoff intended (AuthPage
          // reads location.state.from).
          navigate('/login', {
            replace: true,
            state: safeNext ? { from: safeNext } : undefined,
          });
        });
    } else if (legacyAccessToken && legacyRefreshToken) {
      // Legacy fallback — remove after all clients update
      finalize(legacyAccessToken, legacyRefreshToken);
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
