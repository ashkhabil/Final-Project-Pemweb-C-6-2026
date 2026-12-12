/**
 * Komponen kerangka halaman utama (Navbar atas + area konten utama).
 * Menggunakan NavLink dari React Router agar menu yang aktif otomatis tersorot.
 */
import { NavLink } from 'react-router-dom';

const navClass = ({ isActive }) =>
  `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
    isActive
      ? 'bg-pine text-surface'
      : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
  }`;

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <header className="bg-canvas/90 backdrop-blur-xs border-b border-line sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            {/* <-- GANTI WORDMARK APLIKASI DI BARIS BAWAH INI --> */}
            <span className="text-xl font-bold tracking-tight text-ink">
              DuitOrganisasi<span className="text-terracotta">.</span>
            </span>
            <span className="hidden sm:inline text-xs text-ink-muted">
              Pengajuan Anggaran Organisasi
            </span>
          </div>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/pengajuan" className={navClass}>
              Daftar Pengajuan
            </NavLink>
            <NavLink to="/pengajuan/baru" className={navClass}>
              + Buat Pengajuan
            </NavLink>
            <NavLink to="/master" className={navClass}>
              Master Data
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-7">{children}</main>
    </div>
  );
}
