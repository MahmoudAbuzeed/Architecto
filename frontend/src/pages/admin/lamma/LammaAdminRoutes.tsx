import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { NotFoundPage } from '@/pages/NotFoundPage';
import LammaOverviewPage from './LammaOverviewPage';
import LammaReviewPage from './LammaReviewPage';
import LammaReportsPage from './LammaReportsPage';
import LammaUsersPage from './LammaUsersPage';
import LammaUserDetailPage from './LammaUserDetailPage';
import LammaFlagsPage from './LammaFlagsPage';
import LammaAiPacksPage from './LammaAiPacksPage';
import LammaAuditPage from './LammaAuditPage';
import LammaQuizzesPage from './LammaQuizzesPage';
import LammaQuizDetailPage from './LammaQuizDetailPage';
import LammaQuestionsPage from './LammaQuestionsPage';
import LammaContentStatsPage from './LammaContentStatsPage';
import LammaCommentsPage from './LammaCommentsPage';
import LammaCuratorsPage from './LammaCuratorsPage';
import LammaDailyPage from './LammaDailyPage';
import LammaBadgesPage from './LammaBadgesPage';
import LammaBillingPage from './LammaBillingPage';
import LammaLiveRoomsPage from './LammaLiveRoomsPage';
import LammaPushPage from './LammaPushPage';
import LammaModerationPage from './LammaModerationPage';
import { Spinner } from '@/components/admin/lamma/ui';

// The editor carries Monaco and the format forms: its own chunk.
const LammaPackEditorPage = lazy(() => import('./LammaPackEditorPage'));
// The watch page carries the LiveKit client: its own chunk too.
const LammaRoomWatchPage = lazy(() => import('./LammaRoomWatchPage'));

function EditorSuspense({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Spinner />}>{children}</Suspense>;
}

/** Everything under /admin/lamma, loaded as one chunk the first time an admin opens it. */
export default function LammaAdminRoutes() {
  return (
    <Routes>
      <Route index element={<LammaOverviewPage />} />
      <Route path="review" element={<LammaReviewPage />} />
      <Route path="reports" element={<LammaReportsPage />} />
      <Route path="users" element={<LammaUsersPage />} />
      <Route path="users/:id" element={<LammaUserDetailPage />} />
      <Route path="flags" element={<LammaFlagsPage />} />
      <Route path="ai-packs" element={<LammaAiPacksPage />} />
      <Route path="audit" element={<LammaAuditPage />} />
      <Route path="quizzes" element={<LammaQuizzesPage />} />
      <Route path="premium" element={<LammaQuizzesPage premiumOnly />} />
      <Route
        path="quizzes/new"
        element={
          <EditorSuspense>
            <LammaPackEditorPage />
          </EditorSuspense>
        }
      />
      <Route path="quizzes/:id" element={<LammaQuizDetailPage />} />
      <Route
        path="quizzes/:id/edit"
        element={
          <EditorSuspense>
            <LammaPackEditorPage />
          </EditorSuspense>
        }
      />
      <Route path="questions" element={<LammaQuestionsPage />} />
      <Route path="statistics" element={<LammaContentStatsPage />} />
      <Route path="comments" element={<LammaCommentsPage />} />
      <Route path="curators" element={<LammaCuratorsPage />} />
      <Route path="daily" element={<LammaDailyPage />} />
      <Route path="badges" element={<LammaBadgesPage />} />
      <Route path="billing" element={<LammaBillingPage />} />
      <Route path="live" element={<LammaLiveRoomsPage />} />
      <Route
        path="live/:id/watch"
        element={
          <EditorSuspense>
            <LammaRoomWatchPage />
          </EditorSuspense>
        }
      />
      <Route path="moderation" element={<LammaModerationPage />} />
      <Route path="push" element={<LammaPushPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
