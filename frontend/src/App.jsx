/**
 * Definisi seluruh rute (routing) aplikasi menggunakan React Router + proteksi login & role.
 * - Belum login -> diarahkan otomatis ke /login
 * - Role USER -> bisa akses Dashboard, Daftar, Detail, dan Form Pengajuan
 * - Role ADMIN -> akses penuh termasuk Master Data & aksi verifikasi pengajuan
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PengajuanListPage from './pages/PengajuanListPage.jsx';
import PengajuanDetailPage from './pages/PengajuanDetailPage.jsx';
import PengajuanFormPage from './pages/PengajuanFormPage.jsx';
import MasterDataPage from './pages/MasterDataPage.jsx';

function ProtectedLayout({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function AdminOnly({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route
          path="/"
          element={
            <ProtectedLayout>
              <DashboardPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/pengajuan"
          element={
            <ProtectedLayout>
              <PengajuanListPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/pengajuan/baru"
          element={
            <ProtectedLayout>
              <PengajuanFormPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/pengajuan/:id"
          element={
            <ProtectedLayout>
              <PengajuanDetailPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/pengajuan/:id/edit"
          element={
            <ProtectedLayout>
              <PengajuanFormPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="/master"
          element={
            <AdminOnly>
              <MasterDataPage />
            </AdminOnly>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
