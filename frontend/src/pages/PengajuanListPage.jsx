/**
 * Halaman Daftar Pengajuan.
 * Menyediakan pencarian (dengan debounce 300ms), filter dropdown dari backend (Status, Divisi, Tag),
 * pengurutan, tombol Reset Filter, dan pagination, lengkap dengan loading, empty, dan error state.
 */
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, formatRupiah } from '../lib/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { LoadingState, ErrorAlert, EmptyState } from '../components/StateFeedback.jsx';

const STATUS_OPTIONS = ['DIAJUKAN', 'DISETUJUI', 'SELESAI', 'DITOLAK', 'DIBATALKAN'];

export default function PengajuanListPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, totalData: 0, limit: 5 });
  const [divisiOptions, setDivisiOptions] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);

  // State input pencarian (raw) dan versi debounced (dikirim ke API setelah jeda 300ms)
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [divisiId, setDivisiId] = useState('');
  const [tagId, setTagId] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Ambil pilihan dropdown Divisi & Tag dari endpoint master backend
  useEffect(() => {
    Promise.all([apiFetch('/divisi'), apiFetch('/tags')])
      .then(([divRes, tagRes]) => {
        setDivisiOptions(divRes.data || []);
        setTagOptions(tagRes.data || []);
      })
      .catch(() => {});
  }, []);

  // Debounce 300ms pada input pencarian agar tidak memanggil API di setiap ketikan huruf
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Ambil daftar pengajuan sesuai kombinasi query filter & pagination
  const fetchList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '5',
        sortBy,
        sortOrder,
      });
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (status) params.set('status', status);
      if (divisiId) params.set('divisiId', divisiId);
      if (tagId) params.set('tagId', tagId);

      const res = await apiFetch(`/pengajuan?${params.toString()}`);
      setItems(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, totalData: 0, limit: 5 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, status, divisiId, tagId, sortBy, sortOrder]);

  // Refetch otomatis setiap kali filter, sort, atau halaman berubah
  useEffect(() => {
    fetchList();
  }, [fetchList]);

  // Reset kembali ke halaman 1 setiap kali user mengubah dropdown filter
  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const hasActiveFilter = Boolean(search.trim() || status || divisiId || tagId);

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatus('');
    setDivisiId('');
    setTagId('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Daftar Pengajuan</h1>
          <p className="text-sm text-ink-muted">Total {meta.totalData} pengajuan ditemukan.</p>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-2 rounded-lg border border-line bg-surface text-ink text-sm font-medium hover:bg-surface-subtle transition"
            >
              Reset Filter
            </button>
          )}
          <Link
            to="/pengajuan/baru"
            className="px-4 py-2 rounded-lg bg-pine text-surface text-sm font-semibold hover:bg-pine-hover transition"
          >
            + Buat Pengajuan
          </Link>
        </div>
      </div>

      {/* Card bilah pencarian, filter dropdown, dan pengurutan */}
      <div className="bg-surface border border-line rounded-xl p-4 grid grid-cols-1 md:grid-cols-6 gap-3 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari kode, judul, barang..."
          className="md:col-span-2 px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        />
        <select
          value={status}
          onChange={handleFilterChange(setStatus)}
          className="px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        >
          <option value="">Semua Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={divisiId}
          onChange={handleFilterChange(setDivisiId)}
          className="px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        >
          <option value="">Semua Divisi</option>
          {divisiOptions.map((d) => (
            <option key={d.id} value={d.id}>{d.nama}</option>
          ))}
        </select>
        <select
          value={tagId}
          onChange={handleFilterChange(setTagId)}
          className="px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        >
          <option value="">Semua Tag</option>
          {tagOptions.map((t) => (
            <option key={t.id} value={t.id}>{t.nama}</option>
          ))}
        </select>
        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [field, order] = e.target.value.split(':');
            setSortBy(field);
            setSortOrder(order);
            setPage(1);
          }}
          className="px-3 py-2 border border-line bg-canvas/50 rounded-lg text-sm focus:outline-none focus:border-pine"
        >
          <option value="createdAt:desc">Terbaru</option>
          <option value="createdAt:asc">Terlama</option>
          <option value="totalNominal:desc">Nominal Tertinggi</option>
          <option value="totalNominal:asc">Nominal Terendah</option>
        </select>
      </div>

      <ErrorAlert message={error} onRetry={fetchList} />

      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <div className="space-y-3">
          <EmptyState />
          {hasActiveFilter && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-lg bg-pine text-surface text-sm font-semibold hover:bg-pine-hover transition"
              >
                Tampilkan Semua Data (Reset Filter)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-xl overflow-hidden transition duration-200 hover:border-pine/30 hover:shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-subtle/70 border-b border-line text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode & Judul</th>
                <th className="px-4 py-3 font-semibold">Divisi</th>
                <th className="px-4 py-3 font-semibold">Tag</th>
                <th className="px-4 py-3 font-semibold text-right">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((p) => (
                <tr key={p.id} className="hover:bg-canvas/60 transition">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{p.judul}</p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      <span className="font-mono">{p.kode}</span> · {p._count?.items || 0} item
                    </p>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{p.divisi?.nama}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.tags?.map(({ tag }) => (
                        <span
                          key={tag.id}
                          className="px-2 py-0.5 text-xs rounded-full bg-pine-soft text-pine font-medium"
                        >
                          {tag.nama}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">
                    {formatRupiah(p.totalNominal)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/pengajuan/${p.id}`} className="text-pine font-semibold hover:underline">
                      Detail →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Kontrol pagination */}
          <div className="px-4 py-3 border-t border-line bg-surface-subtle/30 flex items-center justify-between text-sm">
            <span className="text-ink-muted">
              Halaman <strong className="text-ink">{meta.page}</strong> dari{' '}
              <strong className="text-ink">{meta.totalPages}</strong>
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-line bg-surface hover:bg-surface-subtle disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="px-3 py-1 rounded-lg border border-line bg-surface hover:bg-surface-subtle disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
