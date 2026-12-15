/**
 * Halaman Detail Pengajuan (/pengajuan/:id).
 * Menampilkan data induk pengajuan, tabel rincian item, tag M:N, tombol aksi status
 * sesuai aturan transisi, serta timeline riwayat LogAktivitas.
 */
import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiFetch, formatRupiah } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { LoadingState, ErrorAlert } from '../components/StateFeedback.jsx';

export default function PengajuanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [alasanPenolakan, setAlasanPenolakan] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);

  // Ambil detail lengkap pengajuan dari GET /api/pengajuan/:id
  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`/pengajuan/${id}`);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  // Menjalankan aksi perpindahan status (approve, reject, complete, cancel) ke backend
  const runAction = async (endpoint, body = null) => {
    setActionLoading(true);
    setActionError('');
    try {
      const res = await apiFetch(`/pengajuan/${id}/${endpoint}`, {
        method: 'POST',
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      setData(res.data);
      setShowRejectBox(false);
      setAlasanPenolakan('');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Menghapus pengajuan (backend hanya mengizinkan saat status DIAJUKAN)
  const handleDelete = async () => {
    if (!window.confirm('Yakin ingin menghapus pengajuan ini?')) return;
    setActionLoading(true);
    setActionError('');
    try {
      await apiFetch(`/pengajuan/${id}`, { method: 'DELETE' });
      navigate('/pengajuan');
    } catch (err) {
      setActionError(err.message);
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingState message="Memuat detail pengajuan..." />;
  if (error) return <ErrorAlert message={error} onRetry={loadDetail} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header detail & tombol aksi dinamis sesuai status */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/pengajuan" className="text-sm font-medium text-pine hover:underline">
            ← Kembali ke Daftar
          </Link>
          <div className="flex flex-wrap items-center gap-3 mt-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink">{data.judul}</h1>
            <StatusBadge status={data.status} />
          </div>
          <p className="text-sm text-ink-muted mt-1">
            <span className="font-mono">{data.kode}</span> · Divisi{' '}
            <strong className="text-ink">{data.divisi.nama}</strong> (Sisa Anggaran:{' '}
            <strong className="text-pine tabular-nums">{formatRupiah(data.divisi.sisaAnggaran)}</strong>)
          </p>
        </div>

        {/* Tombol aksi sesuai status DAN role pengguna (verifikasi khusus ADMIN) */}
        <div className="flex flex-wrap items-center gap-2">
          {data.status === 'DIAJUKAN' && (
            <>
              {isAdmin ? (
                <>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => runAction('approve')}
                    className="px-4 py-2 rounded-lg bg-pine text-surface text-sm font-semibold hover:bg-pine-hover disabled:opacity-50 transition"
                  >
                    Setujui Pengajuan
                  </button>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => setShowRejectBox((v) => !v)}
                    className="px-4 py-2 rounded-lg bg-[#9E3B33] text-surface text-sm font-semibold hover:bg-[#822E27] disabled:opacity-50 transition"
                  >
                    Tolak
                  </button>
                </>
              ) : (
                <span className="px-3 py-1.5 rounded-lg bg-[#FBF0D9] border border-[#EED8A8] text-[#8A5A16] text-xs font-medium">
                  Menunggu verifikasi Admin / Bendahara
                </span>
              )}
              <Link
                to={`/pengajuan/${id}/edit`}
                className="px-4 py-2 rounded-lg border border-line bg-surface text-ink text-sm font-medium hover:bg-surface-subtle transition"
              >
                Edit
              </Link>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleDelete}
                className="px-3 py-2 rounded-lg border border-[#EBC4C4] text-[#943333] text-sm font-medium hover:bg-[#F8E3E3] transition"
              >
                Hapus
              </button>
            </>
          )}

          {data.status === 'DISETUJUI' && isAdmin && (
            <>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => runAction('complete')}
                className="px-4 py-2 rounded-lg bg-pine text-surface text-sm font-semibold hover:bg-pine-hover disabled:opacity-50 transition"
              >
                Tandai Selesai
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => runAction('cancel')}
                className="px-4 py-2 rounded-lg border border-[#EED8A8] bg-[#FBF0D9] text-[#8A5A16] text-sm font-semibold hover:bg-[#F5E4BE] disabled:opacity-50 transition"
              >
                Batalkan & Kembalikan Saldo
              </button>
            </>
          )}
        </div>
      </div>

      {/* Menampilkan error validasi/bisnis dari backend (misal saldo tidak cukup / double approve) */}
      <ErrorAlert message={actionError} />

      {/* Form inline alasan penolakan saat user klik tombol Tolak */}
      {showRejectBox && (
        <div className="bg-[#F8E3E3] border border-[#EBC4C4] rounded-xl p-4 space-y-3">
          <label className="block text-sm font-semibold text-[#943333]">Alasan Penolakan (Wajib)</label>
          <textarea
            rows={2}
            value={alasanPenolakan}
            onChange={(e) => setAlasanPenolakan(e.target.value)}
            placeholder="Tuliskan alasan penolakan..."
            className="w-full px-3 py-2 border border-[#EBC4C4] rounded-lg text-sm bg-surface focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => runAction('reject', { alasanPenolakan })}
              className="px-4 py-1.5 rounded-lg bg-[#9E3B33] text-surface text-sm font-semibold hover:bg-[#822E27]"
            >
              Konfirmasi Tolak
            </button>
            <button
              type="button"
              onClick={() => setShowRejectBox(false)}
              className="px-3 py-1.5 rounded-lg border border-line bg-surface text-sm"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {data.alasanPenolakan && (
        <div className="bg-[#F8E3E3] border border-[#EBC4C4] rounded-xl p-4 text-sm text-[#943333]">
          <strong>Alasan Penolakan:</strong> {data.alasanPenolakan}
        </div>
      )}

      {/* Card tabel rincian item barang (relasi Induk-Detail) */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <h2 className="font-semibold text-ink">Rincian Barang</h2>
          <div className="flex gap-1.5">
            {data.tags?.map(({ tag }) => (
              <span key={tag.id} className="px-2.5 py-0.5 text-xs rounded-full bg-pine-soft text-pine font-medium">
                #{tag.nama}
              </span>
            ))}
          </div>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-surface-subtle/70 border-b border-line text-ink-muted">
            <tr>
              <th className="px-5 py-2.5 font-semibold">Nama Barang</th>
              <th className="px-5 py-2.5 font-semibold">Kategori</th>
              <th className="px-5 py-2.5 font-semibold text-right">Qty</th>
              <th className="px-5 py-2.5 font-semibold text-right">Harga Satuan</th>
              <th className="px-5 py-2.5 font-semibold text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.items.map((item) => (
              <tr key={item.id} className="hover:bg-canvas/50 transition">
                <td className="px-5 py-2.5 font-medium text-ink">{item.namaBarang}</td>
                <td className="px-5 py-2.5 text-ink-muted">{item.kategori?.nama}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{item.jumlah}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{formatRupiah(item.hargaSatuan)}</td>
                <td className="px-5 py-2.5 text-right font-semibold tabular-nums">{formatRupiah(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-surface-subtle/50 border-t border-line">
            <tr>
              <td colSpan={4} className="px-5 py-3 text-right font-bold text-ink">Total Pengajuan</td>
              <td className="px-5 py-3 text-right font-bold tabular-nums text-pine">
                {formatRupiah(data.totalNominal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Card riwayat LogAktivitas (audit trail transaksi) */}
      <div className="bg-surface border border-line rounded-xl p-5 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <h2 className="font-semibold text-ink mb-3">Riwayat Log Aktivitas</h2>
        <ul className="space-y-3">
          {data.logs.map((log) => (
            <li key={log.id} className="text-sm border-l-2 border-pine/40 pl-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-ink">{log.aksi}</span>
                <StatusBadge status={log.statusBaru} />
                <span className="text-xs text-ink-muted tabular-nums">
                  {new Date(log.createdAt).toLocaleString('id-ID')}
                </span>
              </div>
              <p className="text-ink-muted mt-0.5">{log.catatan}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
