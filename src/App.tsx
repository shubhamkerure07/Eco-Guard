import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AuthProvider } from '@/contexts/AuthContext';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/HomePage';
const WaterPollutionPage = lazy(() =>
  import('@/pages/WaterPollutionPage').then((m) => ({ default: m.WaterPollutionPage })),
);
const WasteManagementPage = lazy(() =>
  import('@/pages/WasteManagementPage').then((m) => ({ default: m.WasteManagementPage })),
);
const ReportIssuePage = lazy(() =>
  import('@/pages/ReportIssuePage').then((m) => ({ default: m.ReportIssuePage })),
);
const CommunityMapPage = lazy(() =>
  import('@/pages/CommunityMapPage').then((m) => ({ default: m.CommunityMapPage })),
);
const CommunityActivitiesPage = lazy(() =>
  import('@/pages/CommunityActivitiesPage').then((m) => ({ default: m.CommunityActivitiesPage })),
);
const AwarenessPage = lazy(() =>
  import('@/pages/AwarenessPage').then((m) => ({ default: m.AwarenessPage })),
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);

const AdminOverviewPage = lazy(() =>
  import('@/pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })),
);
const AdminReportsPage = lazy(() =>
  import('@/pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage })),
);
const AdminActivitiesPage = lazy(() =>
  import('@/pages/admin/AdminActivitiesPage').then((m) => ({ default: m.AdminActivitiesPage })),
);
const AdminVolunteersPage = lazy(() =>
  import('@/pages/admin/AdminVolunteersPage').then((m) => ({ default: m.AdminVolunteersPage })),
);
const AdminAnalyticsPage = lazy(() =>
  import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })),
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
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/water-pollution" element={<WaterPollutionPage />} />
                <Route path="/waste-management" element={<WasteManagementPage />} />
                <Route path="/report-issue" element={<ReportIssuePage />} />
                <Route path="/community-map" element={<CommunityMapPage />} />
                <Route path="/community-activities" element={<CommunityActivitiesPage />} />
                <Route path="/awareness" element={<AwarenessPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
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
                <Route path="activities" element={<AdminActivitiesPage />} />
                <Route path="volunteers" element={<AdminVolunteersPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
