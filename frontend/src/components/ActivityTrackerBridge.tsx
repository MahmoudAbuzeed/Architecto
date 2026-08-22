import { usePageTracking } from '@/hooks/usePageTracking';

/** Null-rendering mount point for first-party activity tracking. */
export function ActivityTrackerBridge() {
  usePageTracking();
  return null;
}
