import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { startTracking, stopTracking, trackPageView } from '@/lib/activity-tracker';

/**
 * Feeds the first-party activity tracker on every navigation. Mount exactly
 * once inside <BrowserRouter> (see ActivityTrackerBridge). StrictMode-safe:
 * trackPageView dedupes on location.key.
 */
export function usePageTracking(): void {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;
    startTracking();
    trackPageView(location.pathname, location.key);
  }, [location.pathname, location.key, isAuthenticated]);

  useEffect(() => () => stopTracking(), []);
}
