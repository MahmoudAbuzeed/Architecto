import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ActivityTrackerBridge } from '@/components/ActivityTrackerBridge';
import { FeedbackWidget } from '@/components/FeedbackWidget';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminRoute } from '@/components/auth/AdminRoute';
import { EnterpriseRoute } from '@/components/auth/EnterpriseRoute';
import { SubscriptionRoute } from '@/components/auth/SubscriptionRoute';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { LandingPage } from '@/pages/LandingPage';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DesignDashboardPage } from '@/pages/DesignDashboardPage';
import { SessionPage } from '@/pages/SessionPage';
import TemplatesPage from '@/pages/TemplatesPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { GalleryDesignPage } from '@/pages/GalleryDesignPage';
import { PricingPage } from '@/pages/PricingPage';
import { ContactPage } from '@/pages/ContactPage';
import { LearnPage } from '@/pages/LearnPage';
import { UnsubscribePage } from '@/pages/UnsubscribePage';
import { LearnGamificationPage } from '@/pages/learn/LearnGamificationPage';
import { LearningCalendarPage } from '@/pages/learn/LearningCalendarPage';
import { GeneratedTopicsPage } from '@/pages/learn/GeneratedTopicsPage';
import { TrackLearnPage } from '@/pages/TrackLearnPage';
import { WalkthroughPage } from '@/pages/WalkthroughPage';
import { InterviewPage } from '@/pages/InterviewPage';
import { InterviewResultPage } from '@/pages/InterviewResultPage';
import MockInterviewPage from '@/pages/MockInterviewPage';
import MockInterviewSessionPage from '@/pages/MockInterviewSessionPage';
import MockInterviewResultPage from '@/pages/MockInterviewResultPage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { TeamsListPage, TeamDetailPage } from '@/pages/TeamPage';
import { TeamWhiteboardPage } from '@/pages/TeamWhiteboardPage';
import { TeamJoinPage } from '@/pages/TeamJoinPage';
import { VerifyEmailPage } from '@/pages/VerifyEmailPage';
import { VerifyOtpPage } from '@/pages/VerifyOtpPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { CandidateInterviewPage } from '@/pages/CandidateInterviewPage';
import { CandidateStepInterviewPage } from '@/pages/CandidateStepInterviewPage';
import { CliAuthPage } from '@/pages/CliAuthPage';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { OnboardingTrackPage } from '@/pages/OnboardingTrackPage';
import { SubscriptionCallbackPage } from '@/pages/SubscriptionCallbackPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminUserDetailPage } from '@/pages/admin/AdminUserDetailPage';
import { AdminSubscriptionsPage } from '@/pages/admin/AdminSubscriptionsPage';
import { AdminAICostPage } from '@/pages/admin/AdminAICostPage';
import { AdminAiUsagePage } from '@/pages/admin/AdminAiUsagePage';
import { AdminContentPage } from '@/pages/admin/AdminContentPage';
import { AdminActivityPage } from '@/pages/admin/AdminActivityPage';
import { AdminInquiriesPage } from '@/pages/admin/AdminInquiriesPage';
import { AdminEnterprisePage } from '@/pages/admin/AdminEnterprisePage';
import { AdminEnterpriseDetailPage } from '@/pages/admin/AdminEnterpriseDetailPage';
import { AdminAuditLogsPage } from '@/pages/admin/AdminAuditLogsPage';
import { AdminBulkOpsPage } from '@/pages/admin/AdminBulkOpsPage';
import { AdminFeatureFlagsPage } from '@/pages/admin/AdminFeatureFlagsPage';
import { AdminPlanFeaturesPage } from '@/pages/admin/AdminPlanFeaturesPage';
import { AdminLearnCachePage } from '@/pages/admin/AdminLearnCachePage';
import { AdminSessionsPage } from '@/pages/admin/AdminSessionsPage';
import { AdminLearnAnalyticsPage } from '@/pages/admin/AdminLearnAnalyticsPage';
import { AdminInterviewAnalyticsPage } from '@/pages/admin/AdminInterviewAnalyticsPage';
import { AdminTeamsPage } from '@/pages/admin/AdminTeamsPage';
import { AdminTeamDetailPage } from '@/pages/admin/AdminTeamDetailPage';
import { AdminScreeningPage } from '@/pages/admin/AdminScreeningPage';
import { AdminIntegrationsPage } from '@/pages/admin/AdminIntegrationsPage';
import { AdminHealthPage } from '@/pages/admin/AdminHealthPage';
import { AdminUserActivityPage } from '@/pages/admin/AdminUserActivityPage';
import { CareerPathsPage } from '@/pages/CareerPathsPage';
import { CompanyPrepPage } from '@/pages/CompanyPrepPage';
import { CompanyPrepDetailPage } from '@/pages/CompanyPrepDetailPage';
import { KpiDashboardPage } from '@/pages/enterprise/KpiDashboardPage';

// Screening workspace (lazy-loaded so the atelier theme + fonts stay in their own chunk)
const ScreeningWorkspaceLayout = lazy(() => import('@/pages/enterprise/screening/ScreeningWorkspaceLayout'));
const TriagePage = lazy(() => import('@/pages/enterprise/screening/TriagePage'));
const CandidateBoardPage = lazy(() => import('@/pages/enterprise/screening/CandidateBoardPage'));
const BlueprintsListPage = lazy(() => import('@/pages/enterprise/screening/BlueprintsListPage'));
const BlueprintDetailPage = lazy(() => import('@/pages/enterprise/screening/BlueprintDetailPage'));
const BlueprintStepDetailPage = lazy(() => import('@/pages/enterprise/screening/BlueprintStepDetailPage'));
const BatchesListPage = lazy(() => import('@/pages/enterprise/screening/BatchesListPage'));
const BatchDetailPage = lazy(() => import('@/pages/enterprise/screening/BatchDetailPage'));
const StandardsPage = lazy(() => import('@/pages/enterprise/screening/StandardsPage'));
// Lamma's admin pages (/admin/lamma/*): their own chunk, loaded when an admin opens them.
const LammaAdminRoutes = lazy(() => import('@/pages/admin/lamma/LammaAdminRoutes'));
// Public SEO topic catalogue — lazy so the ~1,900-topic data stays out of the main bundle.
const TopicsHubPage = lazy(() => import('@/pages/topics/TopicsHubPage'));
const TopicCategoryPage = lazy(() => import('@/pages/topics/TopicCategoryPage'));
const TopicLandingPage = lazy(() => import('@/pages/topics/TopicLandingPage'));

function TopicsSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-muted-foreground">
          Loading topics…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function LammaSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[40vh] flex items-center justify-center text-sm text-muted-foreground">
          Loading Lamma…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function ScreeningSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-muted-foreground">
          Loading the atelier…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
import { LearnPathPage } from '@/pages/LearnPathPage';
import { CareerPathFormPage } from '@/pages/CareerPathFormPage';
import GenerateCareerPathPage from '@/pages/GenerateCareerPathPage';
import FeaturesPage from '@/pages/FeaturesPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ReferralPage } from '@/pages/ReferralPage';
import { SecuritySettingsPage } from '@/pages/SecuritySettingsPage';
import { TermsPage } from '@/pages/TermsPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { RefundPage } from '@/pages/RefundPage';
import { AboutPage } from '@/pages/AboutPage';
import { ShippingPage } from '@/pages/ShippingPage';
import BlogPage from '@/pages/BlogPage';
import BlogPostPage from '@/pages/BlogPostPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useWebMCP } from '@/hooks/useWebMCP';

function WebMCPRegistrar() {
  useWebMCP();
  return null;
}

function FlaggedRoute({ flag, children }: { flag: string; children: React.ReactNode }) {
  const { flags, loaded } = useFeatureFlagStore();
  const user = useAuthStore((s) => s.user);
  // Admins always have access so they can test/preview disabled features
  if (user?.isAdmin) return <>{children}</>;
  // Wait for flags to load before making access decisions
  if (!loaded) return null;
  if (flags[flag] === false) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

// Hard gate for the payment path: fail-closed (missing flag = OFF) and NO admin
// bypass, unlike FlaggedRoute. Used while we migrate off Lemon Squeezy so even
// admins can't reach checkout. Re-enable via the admin Feature Flags UI.
function PaymentsRoute({ children }: { children: React.ReactNode }) {
  const { loaded, isEnabled } = useFeatureFlagStore();
  if (!loaded) return null;
  if (!isEnabled('subscription')) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function App() {
  const { loadUser } = useAuthStore();
  const { fetchFlags } = useFeatureFlagStore();

  useEffect(() => {
    loadUser();
    fetchFlags();
  }, [loadUser, fetchFlags]);

  return (
    <ErrorBoundary>
    <BrowserRouter>
      <WebMCPRegistrar />
      <ActivityTrackerBridge />
      <Routes>
        {/* Candidate-facing screening routes — standalone, no app navbar */}
        <Route path="/screening/interview/:token" element={<FlaggedRoute flag="candidate_screening"><CandidateInterviewPage /></FlaggedRoute>} />
        <Route path="/screening/v2/interview/:token" element={<FlaggedRoute flag="candidate_screening"><CandidateStepInterviewPage /></FlaggedRoute>} />

        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route path="/templates" element={<FlaggedRoute flag="templates"><TemplatesPage /></FlaggedRoute>} />
          <Route path="/gallery" element={<FlaggedRoute flag="gallery"><GalleryPage /></FlaggedRoute>} />
          <Route path="/gallery/:slug" element={<FlaggedRoute flag="gallery"><GalleryDesignPage /></FlaggedRoute>} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/topics" element={<TopicsSuspense><TopicsHubPage /></TopicsSuspense>} />
          <Route path="/topics/category/:category" element={<TopicsSuspense><TopicCategoryPage /></TopicsSuspense>} />
          <Route path="/topics/:slug" element={<TopicsSuspense><TopicLandingPage /></TopicsSuspense>} />
          <Route path="/pricing" element={<PaymentsRoute><PricingPage /></PaymentsRoute>} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/unsubscribe" element={<UnsubscribePage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/refund" element={<RefundPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/shipping" element={<ShippingPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/cli-auth" element={<CliAuthPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route
            path="/onboarding/track"
            element={
              <ProtectedRoute>
                <OnboardingTrackPage />
              </ProtectedRoute>
            }
          />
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
            path="/design"
            element={
              <ProtectedRoute>
                <DesignDashboardPage />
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
                <FlaggedRoute flag="referrals"><ReferralPage /></FlaggedRoute>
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
                <FlaggedRoute flag="learn"><LearnPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/track/:trackSlug"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="learn"><TrackLearnPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/progress"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="learn"><LearnGamificationPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/calendar"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="learn"><LearningCalendarPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/generated"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="learn"><GeneratedTopicsPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/walkthrough/:sessionId"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="learn"><WalkthroughPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="interview"><InterviewPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/results/:id"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="interview"><InterviewResultPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/mock"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="interview"><MockInterviewPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/mock/:id"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="interview"><MockInterviewSessionPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/mock/:id/results"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="interview"><MockInterviewResultPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="leaderboard"><LeaderboardPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          {/*
            Team routes are NOT gated by SubscriptionRoute — anyone invited to a team
            (or an admin) must be able to reach their teams regardless of their personal plan.
            The backend enforces membership: getMyTeams() only returns teams the user belongs to.
          */}
          <Route
            path="/teams"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="teams"><TeamsListPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/:id"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="teams"><TeamDetailPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/:teamId/whiteboard/:whiteboardId"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="whiteboard"><TeamWhiteboardPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams/join/:inviteCode"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="teams"><TeamJoinPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-paths"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="career_paths"><CareerPathsPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-paths/new"
            element={
              <ProtectedRoute>
                <SubscriptionRoute minPlan="pro-plus">
                  <FlaggedRoute flag="career_paths"><CareerPathFormPage /></FlaggedRoute>
                </SubscriptionRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-paths/:id/edit"
            element={
              <ProtectedRoute>
                <SubscriptionRoute minPlan="pro-plus">
                  <FlaggedRoute flag="career_paths"><CareerPathFormPage /></FlaggedRoute>
                </SubscriptionRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-paths/:id/learn"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="career_paths"><LearnPathPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/paths/generate"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="career_paths"><GenerateCareerPathPage /></FlaggedRoute>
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
          {/* Company-Specific Interview Prep — free tier gets one; Pro+ unlimited */}
          <Route
            path="/company-prep"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="company_prep"><CompanyPrepPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/company-prep/:id"
            element={
              <ProtectedRoute>
                <FlaggedRoute flag="company_prep"><CompanyPrepDetailPage /></FlaggedRoute>
              </ProtectedRoute>
            }
          />
          {/* Enterprise Routes (require Team plan or Enterprise account) */}
          <Route
            path="/enterprise/screening"
            element={
              <ProtectedRoute>
                <SubscriptionRoute minPlan="team">
                  <EnterpriseRoute>
                    <FlaggedRoute flag="candidate_screening">
                      <ScreeningSuspense>
                        <ScreeningWorkspaceLayout />
                      </ScreeningSuspense>
                    </FlaggedRoute>
                  </EnterpriseRoute>
                </SubscriptionRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<ScreeningSuspense><TriagePage /></ScreeningSuspense>} />
            <Route path="board" element={<ScreeningSuspense><CandidateBoardPage /></ScreeningSuspense>} />
            <Route path="blueprints" element={<ScreeningSuspense><BlueprintsListPage /></ScreeningSuspense>} />
            <Route path="blueprints/:id" element={<ScreeningSuspense><BlueprintDetailPage /></ScreeningSuspense>} />
            <Route path="blueprints/:id/steps/:stepId" element={<ScreeningSuspense><BlueprintStepDetailPage /></ScreeningSuspense>} />
            <Route path="batches" element={<ScreeningSuspense><BatchesListPage /></ScreeningSuspense>} />
            <Route path="batches/:id" element={<ScreeningSuspense><BatchDetailPage /></ScreeningSuspense>} />
            <Route path="standards" element={<ScreeningSuspense><StandardsPage /></ScreeningSuspense>} />
          </Route>
          <Route
            path="/enterprise/kpi"
            element={
              <ProtectedRoute>
                <SubscriptionRoute minPlan="team">
                  <EnterpriseRoute>
                    <FlaggedRoute flag="kpi_dashboard">
                      <KpiDashboardPage />
                    </FlaggedRoute>
                  </EnterpriseRoute>
                </SubscriptionRoute>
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
            <Route path="user-analytics" element={<AdminUserActivityPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="users/:id" element={<AdminUserDetailPage />} />
            <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="inquiries" element={<AdminInquiriesPage />} />
            <Route path="enterprise" element={<AdminEnterprisePage />} />
            <Route path="enterprise/:id" element={<AdminEnterpriseDetailPage />} />
            <Route path="ai-cost" element={<AdminAICostPage />} />
            <Route path="ai-usage" element={<AdminAiUsagePage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="activity" element={<AdminActivityPage />} />
            <Route path="feature-flags" element={<AdminFeatureFlagsPage />} />
            <Route path="plan-features" element={<AdminPlanFeaturesPage />} />
            <Route path="learn-cache" element={<AdminLearnCachePage />} />
            <Route path="sessions" element={<AdminSessionsPage />} />
            <Route path="learn" element={<AdminLearnAnalyticsPage />} />
            <Route path="interview" element={<AdminInterviewAnalyticsPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="teams/:id" element={<AdminTeamDetailPage />} />
            <Route path="screening" element={<AdminScreeningPage />} />
            <Route path="integrations" element={<AdminIntegrationsPage />} />
            <Route path="health" element={<AdminHealthPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="bulk-ops" element={<AdminBulkOpsPage />} />
            <Route
              path="lamma/*"
              element={
                <LammaSuspense>
                  <LammaAdminRoutes />
                </LammaSuspense>
              }
            />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <FeedbackWidget />
    </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
