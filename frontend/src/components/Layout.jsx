/**
 * Komponen kerangka halaman utama (Navbar atas + info user login + tombol Keluar).
 * Menu Master Data hanya ditampilkan untuk pengguna dengan role ADMIN.
 */
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive
      ? 'bg-pine text-surface'
      : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
  }`;

export default function Layout({ children }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <header className="bg-canvas/90 backdrop-blur-xs border-b border-line sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-xl font-bold tracking-tight text-ink">
              DuitOrganisasi<span className="text-terracotta">.</span>
            </span>
            <span className="hidden lg:inline text-xs text-ink-muted">
              Pengajuan Anggaran Organisasi
            </span>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/pengajuan" className={navClass}>
              Daftar Pengajuan
            </NavLink>
            <NavLink to="/pengajuan/baru" className={navClass}>
              + Buat Pengajuan
            </NavLink>
            {isAdmin && (
              <NavLink to="/master" className={navClass}>
                Master Data
              </NavLink>
            )}
          </nav>

          {/* Info User Login & Tombol Logout */}
          {user && (
            <div className="flex items-center gap-2.5 pl-2 border-l border-line">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-ink">{user.nama}</p>
                <span
                  className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide ${
                    isAdmin
                      ? 'bg-pine text-surface'
                      : 'bg-[#FBF0D9] text-[#8A5A16] border border-[#EED8A8]'
                  }`}
                >
                  {isAdmin ? 'ADMIN' : 'USER'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1.5 rounded-lg border border-line bg-surface text-xs font-medium text-ink-muted hover:bg-surface-subtle hover:text-ink transition"
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-7">{children}</main>
    </div>
  );
}
