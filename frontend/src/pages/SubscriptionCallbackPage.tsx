import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useCategoriesStore } from '@/store/categories.store';
import { Button } from '@/components/ui/button';

/**
 * The payment provider redirects the user here after checkout completes.
 * The actual subscription activation is handled server-side via webhooks.
 * This page reloads the user profile (to pick up the new subscription),
 * invalidates the categories cache (new plan may unlock more tracks), then:
 *  - web sessions: redirect to the dashboard;
 *  - sessions opened from the mobile app (?from=mobile, stashed on /pricing):
 *    stay here and offer a "Return to app" deep link instead, since routing
 *    into the web dashboard would strand the user away from the app.
 */
export function SubscriptionCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loadUser } = useAuthStore();
  const invalidateCategories = useCategoriesStore((s) => s.invalidate);
  const processed = useRef(false);
  const [showReturnToApp, setShowReturnToApp] = useState(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const fromMobile = sessionStorage.getItem('checkoutOrigin') === 'mobile';
    const isTopUp = searchParams.get('topup') === '1';
    const successParam = isTopUp ? 'topup=success' : 'checkout=success';

    // Bust categories cache so new plan limits take effect
    invalidateCategories();

    // Reload user to pick up the updated subscription from the webhook. The
    // provider's cancel URL is this same page with no distinguishing param, so
    // we never claim success here — the app reconciles the real state on its own.
    loadUser().finally(() => {
      if (fromMobile) {
        sessionStorage.removeItem('checkoutOrigin');
        setShowReturnToApp(true);
      } else {
        navigate(`/dashboard?${successParam}`, { replace: true });
      }
    });
  }, [navigate, searchParams, loadUser, invalidateCategories]);

  if (showReturnToApp) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-5 max-w-sm">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Check className="w-7 h-7 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold">All set</p>
            <p className="text-muted-foreground text-sm">
              You can head back to the app. If you completed a purchase, your
              plan updates within a moment.
            </p>
          </div>
          {/* Explicit tap (not an auto-redirect) so iOS doesn't block the
              app-scheme navigation. */}
          <Button asChild size="lg" className="w-full">
            <a href="architecto://checkout/complete">Return to Architecto app</a>
          </Button>
        </div>
      </div>
    );
  }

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
