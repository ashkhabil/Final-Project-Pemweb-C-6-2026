/**
 * Halaman Login untuk User Biasa (Pengurus Divisi) dan Admin (Bendahara).
 * Dilengkapi mode pilih peran / tombol isi cepat akun demo agar pengujian & presentasi lancar.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorAlert } from '../components/StateFeedback.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('USER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mengisi otomatis email & password akun demo sesuai role yang dipilih
  const fillDemoAccount = (role) => {
    setRoleTab(role);
    setError('');
    if (role === 'ADMIN') {
      setEmail('admin@duitorganisasi.id');
      setPassword('admin123');
    } else {
      setEmail('user@duitorganisasi.id');
      setPassword('user123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Identitas Aplikasi */}
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            DuitOrganisasi<span className="text-terracotta">.</span>
          </h1>
          <p className="text-sm text-ink-muted">
            Sistem Pengajuan Anggaran &amp; Pembelian Barang Organisasi
          </p>
        </div>

        {/* Kartu Form Login */}
        <div className="bg-surface border border-line rounded-xl p-6 space-y-5 shadow-xs transition duration-200 hover:border-pine/30 hover:shadow-sm">
          {/* Pilihan Tab Peran (User Biasa vs Admin) */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-surface-subtle">
            <button
              type="button"
              onClick={() => setRoleTab('USER')}
              className={`py-2 rounded-md text-sm font-semibold transition ${
                roleTab === 'USER'
                  ? 'bg-surface text-pine shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              User Biasa
            </button>
            <button
              type="button"
              onClick={() => setRoleTab('ADMIN')}
              className={`py-2 rounded-md text-sm font-semibold transition ${
                roleTab === 'ADMIN'
                  ? 'bg-pine text-surface shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Admin / Bendahara
            </button>
          </div>

          <p className="text-xs text-ink-muted leading-relaxed">
            {roleTab === 'ADMIN'
              ? 'Masuk sebagai Admin (Bendahara) untuk menyetujui, menolak, menyelesaikan, membatalkan pengajuan, dan mengelola Master Data.'
              : 'Masuk sebagai User Biasa (Pengurus Divisi) untuk membuat, mengubah, menghapus pengajuan, dan memantau dashboard.'}
          </p>

          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  roleTab === 'ADMIN' ? 'admin@duitorganisasi.id' : 'user@duitorganisasi.id'
                }
                className="w-full px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-pine hover:bg-pine-hover text-surface text-sm font-semibold transition disabled:opacity-50"
            >
              {loading ? 'Memeriksa akun...' : `Masuk sebagai ${roleTab === 'ADMIN' ? 'Admin' : 'User Biasa'}`}
            </button>
          </form>

          {/* Shortcut Akun Demo */}
          <div className="pt-4 border-t border-line space-y-2">
            <p className="text-xs font-semibold text-ink-muted">Akun Demo Cepat (Klik untuk isi otomatis):</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('USER')}
                className="px-3 py-2 rounded-lg border border-line bg-canvas/60 hover:bg-surface-subtle text-left transition"
              >
                <p className="text-xs font-semibold text-ink">User Biasa</p>
                <p className="text-[11px] font-mono text-ink-muted truncate">user@duitorganisasi.id</p>
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('ADMIN')}
                className="px-3 py-2 rounded-lg border border-pine/30 bg-pine-soft/60 hover:bg-pine-soft text-left transition"
              >
                <p className="text-xs font-semibold text-pine">Admin Bendahara</p>
                <p className="text-[11px] font-mono text-ink-muted truncate">admin@duitorganisasi.id</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
