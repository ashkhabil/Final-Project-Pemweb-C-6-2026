/**
 * Definisi seluruh rute (routing) aplikasi menggunakan React Router.
 * Setiap halaman dibungkus oleh komponen Layout agar navbar selalu tampil konsisten.
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PengajuanListPage from './pages/PengajuanListPage.jsx';
import PengajuanDetailPage from './pages/PengajuanDetailPage.jsx';
import PengajuanFormPage from './pages/PengajuanFormPage.jsx';
import MasterDataPage from './pages/MasterDataPage.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
        {/* Halaman utama: Dashboard Monitoring */}
        <Route path="/" element={<DashboardPage />} />
        {/* Halaman daftar pengajuan (search, filter, sort, pagination) */}
        <Route path="/pengajuan" element={<PengajuanListPage />} />
        {/* Form tambah pengajuan baru */}
        <Route path="/pengajuan/baru" element={<PengajuanFormPage />} />
        {/* Halaman detail pengajuan dengan parameter URL :id */}
        <Route path="/pengajuan/:id" element={<PengajuanDetailPage />} />
        {/* Form edit pengajuan (memakai komponen form yang sama dengan mode edit) */}
        <Route path="/pengajuan/:id/edit" element={<PengajuanFormPage />} />
        {/* Halaman kelola Master Data (Divisi, Kategori, Tag) */}
        <Route path="/master" element={<MasterDataPage />} />
        {/* Redirect jika URL tidak dikenali */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
