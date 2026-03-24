import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useCategoriesStore } from '@/store/categories.store';

/**
 * Lemon Squeezy redirects the user here after checkout completes.
 * The actual subscription activation is handled server-side via LS webhooks.
 * This page reloads the user profile (to pick up the new subscription),
 * invalidates the categories cache (new plan may unlock more tracks),
 * and redirects to the dashboard.
 */
export function SubscriptionCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loadUser } = useAuthStore();
  const invalidateCategories = useCategoriesStore((s) => s.invalidate);
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const isTopUp = searchParams.get('topup') === '1';
    const successParam = isTopUp ? 'topup=success' : 'checkout=success';

    // Bust categories cache so new plan limits take effect
    invalidateCategories();

    // Reload user to pick up updated subscription from the LS webhook
    loadUser()
      .then(() => {
        navigate(`/dashboard?${successParam}`, { replace: true });
      })
      .catch(() => {
        navigate('/dashboard?checkout=success', { replace: true });
      });
  }, [navigate, searchParams, loadUser, invalidateCategories]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-muted-foreground text-sm">Activating your subscription...</p>
        <p className="text-muted-foreground text-xs">This may take a few seconds.</p>
      </div>
    </div>
  );
}
