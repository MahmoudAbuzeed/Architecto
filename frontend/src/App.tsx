import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { FeedbackWidget } from '@/components/FeedbackWidget';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminRoute } from '@/components/auth/AdminRoute';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SessionPage } from '@/pages/SessionPage';
import TemplatesPage from '@/pages/TemplatesPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { GalleryDesignPage } from '@/pages/GalleryDesignPage';
import { PricingPage } from '@/pages/PricingPage';
import { ContactPage } from '@/pages/ContactPage';
import { LearnPage } from '@/pages/LearnPage';
import DailyChallengePage from '@/pages/DailyChallengePage';
import { CategoryDailyChallengePage } from '@/pages/CategoryDailyChallengePage';
import { LearnGamificationPage } from '@/pages/learn/LearnGamificationPage';
import { AnalyzePage } from '@/pages/AnalyzePage';
import { AnalysisResultPage } from '@/pages/AnalysisResultPage';
import { InterviewPage } from '@/pages/InterviewPage';
import { InterviewResultPage } from '@/pages/InterviewResultPage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { TeamsListPage, TeamDetailPage } from '@/pages/TeamPage';
import { TeamWhiteboardPage } from '@/pages/TeamWhiteboardPage';
import { TeamJoinPage } from '@/pages/TeamJoinPage';
import { CICDPage } from '@/pages/CICDPage';
import { VerifyEmailPage } from '@/pages/VerifyEmailPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { CliAuthPage } from '@/pages/CliAuthPage';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { SubscriptionCallbackPage } from '@/pages/SubscriptionCallbackPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminUserDetailPage } from '@/pages/admin/AdminUserDetailPage';
import { AdminSubscriptionsPage } from '@/pages/admin/AdminSubscriptionsPage';
import { AdminAICostPage } from '@/pages/admin/AdminAICostPage';
import { AdminContentPage } from '@/pages/admin/AdminContentPage';
import { AdminActivityPage } from '@/pages/admin/AdminActivityPage';
import { AdminInquiriesPage } from '@/pages/admin/AdminInquiriesPage';
import { AdminEnterprisePage } from '@/pages/admin/AdminEnterprisePage';
import { AdminEnterpriseDetailPage } from '@/pages/admin/AdminEnterpriseDetailPage';
import { AdminAuditLogsPage } from '@/pages/admin/AdminAuditLogsPage';
import { AdminBulkOpsPage } from '@/pages/admin/AdminBulkOpsPage';
import { CareerPathsPage } from '@/pages/CareerPathsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ReferralPage } from '@/pages/ReferralPage';
import { SecuritySettingsPage } from '@/pages/SecuritySettingsPage';
import { TermsPage } from '@/pages/TermsPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { useAuthStore } from '@/store/auth.store';

function App() {
  const { loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/gallery/:slug" element={<GalleryDesignPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/cli-auth" element={<CliAuthPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/subscription/callback" element={<SubscriptionCallbackPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/referrals"
            element={
              <ProtectedRoute>
                <ReferralPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings/security"
            element={
              <ProtectedRoute>
                <SecuritySettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn"
            element={
              <ProtectedRoute>
                <LearnPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/daily"
            element={
              <ProtectedRoute>
                <DailyChallengePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/daily/:category"
            element={
              <ProtectedRoute>
                <CategoryDailyChallengePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/progress"
            element={
              <ProtectedRoute>
                <LearnGamificationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analyze"
            element={
              <ProtectedRoute>
                <AnalyzePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analyze/:id"
            element={
              <ProtectedRoute>
                <AnalysisResultPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview"
            element={
              <ProtectedRoute>
                <InterviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/results/:id"
            element={
              <ProtectedRoute>
                <InterviewResultPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <LeaderboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams"
            element={
              <ProtectedRoute>
                <TeamsListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/:id"
            element={
              <ProtectedRoute>
                <TeamDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/:teamId/whiteboard/:whiteboardId"
            element={
              <ProtectedRoute>
                <TeamWhiteboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/join/:inviteCode"
            element={
              <ProtectedRoute>
                <TeamJoinPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-paths"
            element={
              <ProtectedRoute>
                <CareerPathsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cicd"
            element={
              <ProtectedRoute>
                <CICDPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/session/:id"
            element={
              <ProtectedRoute>
                <SessionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="users/:id" element={<AdminUserDetailPage />} />
            <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="inquiries" element={<AdminInquiriesPage />} />
            <Route path="enterprise" element={<AdminEnterprisePage />} />
            <Route path="enterprise/:id" element={<AdminEnterpriseDetailPage />} />
            <Route path="ai-cost" element={<AdminAICostPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="activity" element={<AdminActivityPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="bulk-ops" element={<AdminBulkOpsPage />} />
          </Route>
        </Route>
      </Routes>
      <FeedbackWidget />
    </BrowserRouter>
  );
}

export default App;
