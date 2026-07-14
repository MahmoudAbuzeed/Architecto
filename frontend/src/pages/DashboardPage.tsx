import { SoloDashboardPage } from './SoloDashboardPage';

/**
 * Home dashboard. Every user now lands on the Solo (consumer) dashboard —
 * the app is launch-focused on Learn + AI Design, and the enterprise surfaces
 * (Team Workspace, AI Hiring/screening, KPI) are feature-flagged off. The old
 * admin/enterprise branch used to send admins and enterprise accounts to
 * EnterpriseDashboardPage; that page is kept in the codebase and can be routed
 * back here once those flags are re-enabled.
 */
export function DashboardPage() {
  return <SoloDashboardPage />;
}
