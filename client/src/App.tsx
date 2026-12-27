import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useParams, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { StreakProvider } from './contexts/StreakContext';
import { MotionProvider } from './providers/MotionProvider';
import InstallBanner from './components/InstallBanner';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import { Toaster } from './components/ui/sonner';
import RouteFallback from './components/RouteFallback';
import { queryClient } from './lib/queryClient';

// Landing stays in the initial bundle for LCP; every other page is split into
// its own chunk and fetched on navigation.
import LandingPage from './pages/LandingPage';
import { ErrorBoundary } from './pages/StudySessionPageError';

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const AuthCallbackPage = lazy(() => import('./pages/auth/AuthCallbackPage'));
const CompleteProfilePage = lazy(() => import('./pages/auth/CompleteProfilePage'));
const SetPasswordPage = lazy(() => import('./pages/auth/SetPasswordPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ExamsPage = lazy(() => import('./pages/ExamsPage'));
const TakeExamPage = lazy(() => import('./pages/TakeExamPage'));
const ExamResultPage = lazy(() => import('./pages/ExamResultPage'));
const ManageExamsPage = lazy(() => import('./pages/ManageExamsPage'));
const StudyHubPage = lazy(() => import('./pages/StudyHubPage'));
const StudySessionPage = lazy(() => import('./pages/StudySessionPage'));
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'));
const ManageMaterialsPage = lazy(() => import('./pages/ManageMaterialsPage'));
const MaterialViewPage = lazy(() => import('./pages/MaterialViewPage'));
const RevieweeMaterialViewPage = lazy(() => import('./pages/RevieweeMaterialViewPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const StudentProfileViewPage = lazy(() => import('./pages/StudentProfileViewPage'));
const VideoConferencePage = lazy(() => import('./pages/VideoConferencePage'));
const DeckEditorPage = lazy(() => import('./pages/StudyMaterialEditorPage'));
const LogsPage = lazy(() => import('./pages/LogsPage'));
const CreateExamPage = lazy(() => import('./pages/CreateExamPage'));
const ManageExamViewPage = lazy(() => import('./pages/ManageExamViewPage'));
const StudentManagementPage = lazy(() => import('./pages/StudentManagementPage'));
const ProgramsPage = lazy(() => import('./pages/ProgramsPage'));
const CampusesPage = lazy(() => import('./pages/CampusesPage'));
const ManageCategoriesPage = lazy(() => import('./pages/ManageCategoriesPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));

function LegacyManageExamAnalyticsRedirect() {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/manage-exams" replace />;
  return <Navigate to={`/manage-exams/${id}/view`} replace />;
}

function LegacyManageExamSubmissionsRedirect() {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/manage-exams" replace />;
  return <Navigate to={`/manage-exams/${id}/view`} replace />;
}

// The exam review is now merged into the result page at /exams/:id/result.
// Keep the old /exams/:id/review route redirecting there (query preserved).
function ExamReviewRedirect() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  if (!id) return <Navigate to="/exams" replace />;
  return <Navigate to={`/exams/${id}/result${location.search}`} replace />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <MotionProvider>
            <Suspense fallback={<RouteFallback />}>
            <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Supabase auth landings. These sit outside ProtectedRoute: the
                user is mid-authentication and has no profile yet, so the guard
                would bounce them straight back out. */}
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/complete-profile" element={<CompleteProfilePage />} />
            <Route path="/set-password" element={<SetPasswordPage />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<StreakProvider><Outlet /></StreakProvider>}>
              <Route element={<RoleRoute allowedRoles={['REVIEWEE']} />}>
                <Route path="/onboarding" element={<OnboardingPage />} />
              </Route>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />

                {/* Reviewee Routes */}
                <Route element={<RoleRoute allowedRoles={['REVIEWEE']} />}>
                  <Route path="/study" element={<StudyHubPage />} />
                  <Route path="/study/:id/view" element={<RevieweeMaterialViewPage />} />
                  <Route path="/study/:id" element={<ErrorBoundary><StudySessionPage /></ErrorBoundary>} />
                  <Route path="/exams" element={<ExamsPage />} />
                  <Route path="/exams/:id/take" element={<TakeExamPage />} />
                  {/* The result page slides in from the right on mount (e.g. when
                      arriving straight from a completed take) — a subtle polish,
                      not a full page transition. */}
                  <Route
                    path="/exams/:id/result"
                    element={
                      <div className="animate-in slide-in-from-right-4 fade-in-0 duration-300">
                        <ExamResultPage />
                      </div>
                    }
                  />
                  <Route path="/exams/:id/review" element={<ExamReviewRedirect />} />
                </Route>

                {/* Reviewer/Admin Routes */}
                <Route element={<RoleRoute allowedRoles={['ADMIN', 'REVIEWER']} />}>
                  <Route path="/materials" element={<ManageMaterialsPage />} />
                  <Route path="/materials/create" element={<DeckEditorPage />} />
                  <Route path="/materials/:id/view" element={<MaterialViewPage />} />
                  <Route path="/materials/:id/edit" element={<DeckEditorPage />} />
                  <Route path="/manage-exams" element={<ManageExamsPage />} />
                  <Route path="/manage-exams/create" element={<CreateExamPage />} />
                  <Route path="/manage-exams/:id/view" element={<ManageExamViewPage />} />
                  <Route path="/manage-exams/:id/submissions" element={<LegacyManageExamSubmissionsRedirect />} />
                  <Route path="/manage-exams/:id/edit" element={<CreateExamPage />} />
                  <Route path="/manage-exams/:id/analytics" element={<LegacyManageExamAnalyticsRedirect />} />
                  <Route path="/students" element={<StudentManagementPage />} />
                  <Route path="/student/:id/profile" element={<StudentProfileViewPage />} />
                  <Route path="/reviewer/students" element={<Navigate to="/students" replace />} />
                  <Route path="/admin/students" element={<Navigate to="/students" replace />} />
                </Route>

                {/* Admin Only Routes */}
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin/users" element={<UserManagementPage />} />
                  <Route path="/admin/programs" element={<ProgramsPage />} />
                  <Route path="/admin/campuses" element={<CampusesPage />} />
                  <Route path="/admin/categories" element={<ManageCategoriesPage />} />
                  <Route path="/admin/logs" element={<LogsPage />} />
                </Route>

                {/* Shared Routes */}
                <Route path="/conferences" element={<VideoConferencePage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
              </Route>
            </Route>

            {/* Redirects */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
            </Suspense>
          </MotionProvider>
          <InstallBanner />
        </NotificationProvider>
      </AuthProvider>
      <Toaster />
    </Router>
    </QueryClientProvider>
  );
}


export default App;
