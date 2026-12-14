/**
 * Halaman Dashboard Monitoring.
 * Menampilkan ringkasan jumlah & nominal pengajuan per status (mendukung filter Divisi & Tag
 * lintas halaman pagination), progress bar serapan anggaran per divisi, dan log aktivitas terbaru.
 * Data diperbarui otomatis tiap 10 detik.
 */
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, formatRupiah } from '../lib/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { LoadingState, ErrorAlert } from '../components/StateFeedback.jsx';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [divisiOptions, setDivisiOptions] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [divisiId, setDivisiId] = useState('');
  const [tagId, setTagId] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  // Ambil pilihan dropdown Divisi & Tag dari endpoint backend
  useEffect(() => {
    Promise.all([apiFetch('/divisi'), apiFetch('/tags')])
      .then(([divRes, tagRes]) => {
        setDivisiOptions(divRes.data || []);
        setTagOptions(tagRes.data || []);
      })
      .catch(() => {});
  }, []);

  // Mengambil data agregasi dari GET /api/dashboard/summary sesuai filter aktif
  const loadSummary = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (divisiId) params.set('divisiId', divisiId);
        if (tagId) params.set('tagId', tagId);
        const query = params.toString() ? `?${params.toString()}` : '';

        const res = await apiFetch(`/dashboard/summary${query}`);
        setSummary(res.data);
        setLastUpdated(new Date());
      } catch (err) {
        setError(err.message);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [divisiId, tagId]
  );

  // Jalankan fetch saat halaman dibuka / filter berubah + polling otomatis setiap 10 detik
  useEffect(() => {
    loadSummary(false);
    const interval = setInterval(() => loadSummary(true), 10000);
    return () => clearInterval(interval);
  }, [loadSummary]);

  const hasFilter = Boolean(divisiId || tagId);

  return (
    <div className="space-y-6">
      {/* Header halaman + indikator waktu terakhir diperbarui */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Dashboard Monitoring</h1>
          <p className="text-sm text-ink-muted">
            Rekap seluruh data pengajuan & serapan anggaran lintas halaman (auto-refresh tiap 10 detik).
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

      {/* Filter Dashboard (Divisi & Tag) agar rekap bisa dicocokkan langsung dengan filter halaman Daftar */}
      <div className="bg-surface border border-line rounded-xl p-4 flex flex-wrap items-center gap-3 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Filter Rekap:
        </span>
        <select
          value={divisiId}
          onChange={(e) => setDivisiId(e.target.value)}
          className="px-3 py-1.5 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        >
          <option value="">Semua Divisi</option>
          {divisiOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nama}
            </option>
          ))}
        </select>
        <select
          value={tagId}
          onChange={(e) => setTagId(e.target.value)}
          className="px-3 py-1.5 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        >
          <option value="">Semua Tag</option>
          {tagOptions.map((t) => (
            <option key={t.id} value={t.id}>
              #{t.nama}
            </option>
          ))}
        </select>
        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setDivisiId('');
              setTagId('');
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-line bg-surface-subtle text-ink hover:bg-line transition"
          >
            Reset Filter
          </button>
        )}
        {summary && (
          <span className="ml-auto text-sm text-ink-muted tabular-nums">
            Total sesuai filter: <strong className="text-ink">{summary.totalPengajuan}</strong> pengajuan
          </span>
        )}
      </div>

      {loading ? (
        <LoadingState message="Memuat ringkasan dashboard..." />
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => loadSummary(false)} />
      ) : !summary ? null : (
        <>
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
        </>
      )}
    </div>
  );
}
