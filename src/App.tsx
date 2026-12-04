import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/HomePage';

const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const WaterPollutionPage = lazy(() =>
  import('@/pages/WaterPollutionPage').then((m) => ({ default: m.WaterPollutionPage })),
);
const WasteManagementPage = lazy(() =>
  import('@/pages/WasteManagementPage').then((m) => ({ default: m.WasteManagementPage })),
);
const CalculatorsPage = lazy(() =>
  import('@/pages/CalculatorsPage').then((m) => ({ default: m.CalculatorsPage })),
);
const ReportIssuePage = lazy(() =>
  import('@/pages/ReportIssuePage').then((m) => ({ default: m.ReportIssuePage })),
);
const TrackReportPage = lazy(() =>
  import('@/pages/TrackReportPage').then((m) => ({ default: m.TrackReportPage })),
);
const CommunityMapPage = lazy(() =>
  import('@/pages/CommunityMapPage').then((m) => ({ default: m.CommunityMapPage })),
);
const ProjectsPage = lazy(() =>
  import('@/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const ProjectDetailPage = lazy(() =>
  import('@/pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
);
const EventsPage = lazy(() =>
  import('@/pages/EventsPage').then((m) => ({ default: m.EventsPage })),
);
const PartnersPage = lazy(() =>
  import('@/pages/PartnersPage').then((m) => ({ default: m.PartnersPage })),
);
const NewsPage = lazy(() => import('@/pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const NewsDetailPage = lazy(() =>
  import('@/pages/NewsDetailPage').then((m) => ({ default: m.NewsDetailPage })),
);
const AwarenessPage = lazy(() =>
  import('@/pages/AwarenessPage').then((m) => ({ default: m.AwarenessPage })),
);
const FaqPage = lazy(() => import('@/pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);

// Legal & Transparency
const PrivacyPage = lazy(() =>
  import('@/pages/legal/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('@/pages/legal/TermsPage').then((m) => ({ default: m.TermsPage })),
);
const ReportingGuidelinesPage = lazy(() =>
  import('@/pages/legal/ReportingGuidelinesPage').then((m) => ({
    default: m.ReportingGuidelinesPage,
  })),
);
const DataPolicyPage = lazy(() =>
  import('@/pages/legal/DataPolicyPage').then((m) => ({ default: m.DataPolicyPage })),
);

// Auth & User Portal
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ProfilePage = lazy(() =>
  import('@/pages/user/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const MyReportsPage = lazy(() =>
  import('@/pages/user/MyReportsPage').then((m) => ({ default: m.MyReportsPage })),
);
const MyActivitiesPage = lazy(() =>
  import('@/pages/user/MyActivitiesPage').then((m) => ({ default: m.MyActivitiesPage })),
);

// Admin Pages
const AdminOverviewPage = lazy(() =>
  import('@/pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })),
);
const AdminReportsPage = lazy(() =>
  import('@/pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage })),
);
const AdminProjectsPage = lazy(() =>
  import('@/pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })),
);
const AdminEventsPage = lazy(() =>
  import('@/pages/admin/AdminEventsPage').then((m) => ({ default: m.AdminEventsPage })),
);
const AdminPartnersPage = lazy(() =>
  import('@/pages/admin/AdminPartnersPage').then((m) => ({ default: m.AdminPartnersPage })),
);
const AdminUsersPage = lazy(() =>
  import('@/pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
);
const AdminAnalyticsPage = lazy(() =>
  import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })),
);
const AdminContentPage = lazy(() =>
  import('@/pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage })),
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
);

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center text-sm text-[#526057]">
      Loading view...
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public & User Portal Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/water" element={<WaterPollutionPage />} />
                  <Route path="/water-pollution" element={<WaterPollutionPage />} />
                  <Route path="/waste" element={<WasteManagementPage />} />
                  <Route path="/waste-management" element={<WasteManagementPage />} />
                  <Route path="/calculators" element={<CalculatorsPage />} />
                  <Route path="/report-issue" element={<ReportIssuePage />} />
                  <Route path="/track-report" element={<TrackReportPage />} />
                  <Route path="/community-map" element={<CommunityMapPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/community-activities" element={<EventsPage />} />
                  <Route path="/partners" element={<PartnersPage />} />
                  <Route path="/news" element={<NewsPage />} />
                  <Route path="/news/:slug" element={<NewsDetailPage />} />
                  <Route path="/awareness" element={<AwarenessPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* Legal & Transparency */}
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/reporting-guidelines" element={<ReportingGuidelinesPage />} />
                  <Route path="/data-policy" element={<DataPolicyPage />} />

                  {/* Authenticated User Portal */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-reports"
                    element={
                      <ProtectedRoute>
                        <MyReportsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-activities"
                    element={
                      <ProtectedRoute>
                        <MyActivitiesPage />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                {/* Authentication Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected Admin Operations Shell */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="projects" element={<AdminProjectsPage />} />
                  <Route path="events" element={<AdminEventsPage />} />
                  <Route path="activities" element={<AdminEventsPage />} />
                  <Route path="partners" element={<AdminPartnersPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="volunteers" element={<AdminUsersPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                  <Route path="content" element={<AdminContentPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
