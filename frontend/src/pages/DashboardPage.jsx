/**
 * Halaman Dashboard Monitoring.
 * Menampilkan ringkasan jumlah & nominal pengajuan per status, progress bar serapan
 * anggaran per divisi, dan log aktivitas terbaru. Data diperbarui otomatis tiap 10 detik.
 */
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, formatRupiah } from '../lib/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { LoadingState, ErrorAlert } from '../components/StateFeedback.jsx';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  // Mengambil data agregasi dari GET /api/dashboard/summary
  const loadSummary = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/dashboard/summary');
      setSummary(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Jalankan fetch saat halaman dibuka + polling otomatis setiap 10 detik
  useEffect(() => {
    loadSummary(false);
    const interval = setInterval(() => loadSummary(true), 10000);
    return () => clearInterval(interval);
  }, [loadSummary]);

  if (loading) return <LoadingState message="Memuat ringkasan dashboard..." />;
  if (error) return <ErrorAlert message={error} onRetry={() => loadSummary(false)} />;
  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Header halaman + indikator waktu terakhir diperbarui */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Dashboard Monitoring</h1>
          <p className="text-sm text-ink-muted">
            Rekap seluruh data pengajuan & serapan anggaran (auto-refresh tiap 10 detik).
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-ink-muted tabular-nums">
              Diperbarui: {lastUpdated.toLocaleTimeString('id-ID')}
            </span>
          )}
          <button
            type="button"
            onClick={() => loadSummary(false)}
            className="px-3.5 py-1.5 text-sm font-medium rounded-lg border border-line bg-surface hover:bg-surface-subtle transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Kartu KPI ringkasan per status dengan efek hover lembut */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {summary.rekapStatus.map((item) => (
          <div
            key={item.status}
            className="bg-surface border border-line rounded-xl p-4 transition duration-200 hover:-translate-y-0.5 hover:border-pine/40 hover:shadow-md"
          >
            <StatusBadge status={item.status} />
            <p className="text-2xl font-bold tabular-nums text-ink mt-3">{item.jumlah}</p>
            <p className="text-xs text-ink-muted tabular-nums mt-1">{formatRupiah(item.totalNominal)}</p>
          </div>
        ))}
      </div>

      {/* Card serapan anggaran per divisi (berubah jadi terracotta jika > 85%) */}
      <div className="bg-surface border border-line rounded-xl p-5 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <h2 className="text-lg font-semibold text-ink mb-4">Serapan Anggaran per Divisi</h2>
        <div className="space-y-4">
          {summary.rekapDivisi.map((div) => {
            const persen =
              div.paguAnggaran > 0
                ? Math.min(100, Math.round((div.terpakai / div.paguAnggaran) * 100))
                : 0;
            return (
              <div key={div.id} className="space-y-1.5">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-medium text-ink">
                    {div.nama}{' '}
                    <span className="text-xs text-ink-muted">({div.jumlahPengajuan} pengajuan)</span>
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    Sisa: <strong className="text-pine">{formatRupiah(div.sisaAnggaran)}</strong> /{' '}
                    {formatRupiah(div.paguAnggaran)}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      persen > 85 ? 'bg-terracotta' : 'bg-pine'
                    }`}
                    style={{ width: `${persen}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Card riwayat 8 aktivitas log terakhir */}
      <div className="bg-surface border border-line rounded-xl p-5 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <h2 className="text-lg font-semibold text-ink mb-3">Aktivitas Log Terbaru</h2>
        <ul className="divide-y divide-line">
          {summary.aktivitasTerbaru.map((log) => (
            <li key={log.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
              <div>
                <Link
                  to={`/pengajuan/${log.pengajuan.id}`}
                  className="font-mono text-xs font-semibold text-pine hover:underline"
                >
                  {log.pengajuan.kode}
                </Link>{' '}
                <span className="text-ink-muted">— {log.catatan}</span>
              </div>
              <StatusBadge status={log.statusBaru} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
