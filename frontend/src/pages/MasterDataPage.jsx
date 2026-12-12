/**
 * Halaman Master Data.
 * Memungkinkan pengelolaan data referensi Divisi (beserta pagu anggaran),
 * Kategori Barang, dan Tag (M:N) yang digunakan sebagai dropdown di seluruh aplikasi.
 */
import { useEffect, useState, useCallback } from 'react';
import { apiFetch, formatRupiah } from '../lib/api.js';
import { ErrorAlert, LoadingState } from '../components/StateFeedback.jsx';

export default function MasterDataPage() {
  const [divisi, setDivisi] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State input untuk tambah data master baru
  const [namaDivisi, setNamaDivisi] = useState('');
  const [paguDivisi, setPaguDivisi] = useState('');
  const [namaKategori, setNamaKategori] = useState('');
  const [namaTag, setNamaTag] = useState('');

  // Muat ketiga tabel master secara paralel dari backend
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [d, k, t] = await Promise.all([
        apiFetch('/divisi'),
        apiFetch('/kategori'),
        apiFetch('/tags'),
      ]);
      setDivisi(d.data || []);
      setKategori(k.data || []);
      setTags(t.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Tambah divisi baru beserta pagu anggarannya
  const addDivisi = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/divisi', {
        method: 'POST',
        body: JSON.stringify({ nama: namaDivisi, paguAnggaran: Number(paguDivisi) }),
      });
      setNamaDivisi('');
      setPaguDivisi('');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  // Helper tambah Kategori atau Tag (keduanya hanya membutuhkan field `nama`)
  const addSimple = async (endpoint, nama, reset) => {
    setError('');
    try {
      await apiFetch(endpoint, { method: 'POST', body: JSON.stringify({ nama }) });
      reset('');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  // Hapus data master; jika masih terpakai di pengajuan, error dari backend akan tampil di ErrorAlert
  const deleteMaster = async (endpoint) => {
    setError('');
    try {
      await apiFetch(endpoint, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingState message="Memuat master data..." />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Master Data</h1>
      <ErrorAlert message={error} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card Master Divisi */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-4 transition duration-200 hover:-translate-y-0.5 hover:border-pine/40 hover:shadow-md">
          <h2 className="font-semibold text-ink">Divisi & Pagu</h2>
          <form onSubmit={addDivisi} className="space-y-2">
            <input
              type="text"
              required
              value={namaDivisi}
              onChange={(e) => setNamaDivisi(e.target.value)}
              placeholder="Nama divisi"
              className="w-full px-3 py-1.5 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
            />
            <input
              type="number"
              required
              min="0"
              value={paguDivisi}
              onChange={(e) => setPaguDivisi(e.target.value)}
              placeholder="Pagu anggaran (Rp)"
              className="w-full px-3 py-1.5 border border-line bg-canvas/40 rounded-lg text-sm tabular-nums focus:outline-none focus:border-pine"
            />
            <button className="w-full py-1.5 rounded-lg bg-pine hover:bg-pine-hover text-surface text-sm font-medium transition">
              + Tambah Divisi
            </button>
          </form>
          <ul className="divide-y divide-line text-sm">
            {divisi.map((d) => (
              <li key={d.id} className="py-2 flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{d.nama}</p>
                  <p className="text-xs text-ink-muted tabular-nums">Sisa: {formatRupiah(d.sisaAnggaran)}</p>
                </div>
                <button
                  onClick={() => deleteMaster(`/divisi/${d.id}`)}
                  className="text-xs text-[#943333] hover:underline"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Card Master Kategori */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-4 transition duration-200 hover:-translate-y-0.5 hover:border-pine/40 hover:shadow-md">
          <h2 className="font-semibold text-ink">Kategori Barang</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSimple('/kategori', namaKategori, setNamaKategori);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              required
              value={namaKategori}
              onChange={(e) => setNamaKategori(e.target.value)}
              placeholder="Nama kategori"
              className="flex-1 px-3 py-1.5 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
            />
            <button className="px-3.5 py-1.5 rounded-lg bg-pine hover:bg-pine-hover text-surface text-sm font-medium transition">
              +
            </button>
          </form>
          <ul className="divide-y divide-line text-sm">
            {kategori.map((k) => (
              <li key={k.id} className="py-2 flex items-center justify-between">
                <span className="text-ink">{k.nama}</span>
                <button
                  onClick={() => deleteMaster(`/kategori/${k.id}`)}
                  className="text-xs text-[#943333] hover:underline"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Card Master Tag */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-4 transition duration-200 hover:-translate-y-0.5 hover:border-pine/40 hover:shadow-md">
          <h2 className="font-semibold text-ink">Tag (Many-to-Many)</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSimple('/tags', namaTag, setNamaTag);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              required
              value={namaTag}
              onChange={(e) => setNamaTag(e.target.value)}
              placeholder="Nama tag"
              className="flex-1 px-3 py-1.5 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
            />
            <button className="px-3.5 py-1.5 rounded-lg bg-pine hover:bg-pine-hover text-surface text-sm font-medium transition">
              +
            </button>
          </form>
          <ul className="divide-y divide-line text-sm">
            {tags.map((t) => (
              <li key={t.id} className="py-2 flex items-center justify-between">
                <span className="text-pine font-medium">#{t.nama}</span>
                <button
                  onClick={() => deleteMaster(`/tags/${t.id}`)}
                  className="text-xs text-[#943333] hover:underline"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
