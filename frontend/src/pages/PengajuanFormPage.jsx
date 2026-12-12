/**
 * Halaman Formulir Tambah & Edit Pengajuan.
 * Mengambil opsi dropdown Divisi, Kategori, dan Tag dari backend, serta mendukung
 * penambahan/penghapusan baris ItemPengajuan secara dinamis sebelum dikirim ke API.
 */
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch, formatRupiah } from '../lib/api.js';
import { ErrorAlert, LoadingState } from '../components/StateFeedback.jsx';

// Template objek untuk 1 baris item baru
const emptyItem = () => ({ kategoriId: '', namaBarang: '', jumlah: 1, hargaSatuan: '' });

export default function PengajuanFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id); // Jika ada parameter :id di URL, berarti mode edit
  const navigate = useNavigate();

  const [divisiList, setDivisiList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [tagList, setTagList] = useState([]);

  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [divisiId, setDivisiId] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [items, setItems] = useState([emptyItem()]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Muat opsi master dari backend; jika mode edit, isi form dengan data pengajuan eksisting
  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [divRes, katRes, tagRes] = await Promise.all([
          apiFetch('/divisi'),
          apiFetch('/kategori'),
          apiFetch('/tags'),
        ]);
        setDivisiList(divRes.data || []);
        setKategoriList(katRes.data || []);
        setTagList(tagRes.data || []);

        if (isEdit) {
          const detailRes = await apiFetch(`/pengajuan/${id}`);
          const p = detailRes.data;
          setJudul(p.judul);
          setDeskripsi(p.deskripsi || '');
          setDivisiId(String(p.divisiId));
          setSelectedTags(p.tags.map((t) => t.tagId));
          setItems(
            p.items.map((it) => ({
              kategoriId: String(it.kategoriId),
              namaBarang: it.namaBarang,
              jumlah: it.jumlah,
              hargaSatuan: Number(it.hargaSatuan),
            }))
          );
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, [id, isEdit]);

  // Tambah/hapus ID tag pada state multi-select (relasi M:N)
  const toggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  // Ubah nilai salah satu field pada baris item ke-idx
  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  // Hapus baris item (minimal selalu menyisakan 1 baris)
  const removeItem = (idx) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  // Hitung estimasi total di UI (backend tetap menghitung ulang saat simpan untuk keamanan)
  const totalPreview = items.reduce(
    (sum, it) => sum + (Number(it.jumlah) || 0) * (Number(it.hargaSatuan) || 0),
    0
  );

  // Kirim payload POST (buat baru) atau PUT (edit) ke backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        judul,
        deskripsi,
        divisiId: Number(divisiId),
        tagIds: selectedTags,
        items: items.map((it) => ({
          kategoriId: Number(it.kategoriId),
          namaBarang: it.namaBarang,
          jumlah: Number(it.jumlah),
          hargaSatuan: Number(it.hargaSatuan),
        })),
      };

      const res = await apiFetch(isEdit ? `/pengajuan/${id}` : '/pengajuan', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });

      navigate(`/pengajuan/${res.data.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState message="Menyiapkan formulir..." />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">
        {isEdit ? 'Edit Pengajuan Anggaran' : 'Buat Pengajuan Anggaran Baru'}
      </h1>

      <ErrorAlert message={error} />

      {/* Card informasi umum pengajuan & pemilihan Tag */}
      <div className="bg-surface border border-line rounded-xl p-5 space-y-4 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Judul Pengajuan *</label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Kebutuhan Seminar Nasional"
              className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Divisi *</label>
            <select
              required
              value={divisiId}
              onChange={(e) => setDivisiId(e.target.value)}
              className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
            >
              <option value="">-- Pilih Divisi --</option>
              {divisiList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama} (Sisa: {formatRupiah(d.sisaAnggaran)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Deskripsi</label>
          <textarea
            rows={2}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-2">Tag (Boleh pilih lebih dari satu)</label>
          <div className="flex flex-wrap gap-2">
            {tagList.map((tag) => {
              const active = selectedTags.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                    active
                      ? 'bg-pine text-surface border-pine'
                      : 'bg-surface text-ink-muted border-line hover:bg-surface-subtle'
                  }`}
                >
                  #{tag.nama}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Card daftar item barang dinamis (Induk-Detail) */}
      <div className="bg-surface border border-line rounded-xl p-5 space-y-4 transition duration-200 hover:border-pine/30 hover:shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Item Barang *</h2>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, emptyItem()])}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-surface-subtle text-ink hover:bg-line transition"
          >
            + Tambah Baris Item
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end border-b border-line pb-3">
              <div className="md:col-span-4">
                <label className="block text-xs text-ink-muted mb-1">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={item.namaBarang}
                  onChange={(e) => updateItem(idx, 'namaBarang', e.target.value)}
                  placeholder="Nama barang / jasa"
                  className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs text-ink-muted mb-1">Kategori</label>
                <select
                  required
                  value={item.kategoriId}
                  onChange={(e) => updateItem(idx, 'kategoriId', e.target.value)}
                  className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm focus:outline-none focus:border-pine"
                >
                  <option value="">-- Kategori --</option>
                  {kategoriList.map((k) => (
                    <option key={k.id} value={k.id}>{k.nama}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-ink-muted mb-1">Jumlah</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={item.jumlah}
                  onChange={(e) => updateItem(idx, 'jumlah', e.target.value)}
                  className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm tabular-nums focus:outline-none focus:border-pine"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-ink-muted mb-1">Harga Satuan</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={item.hargaSatuan}
                  onChange={(e) => updateItem(idx, 'hargaSatuan', e.target.value)}
                  className="w-full px-3 py-2 border border-line bg-canvas/40 rounded-lg text-sm tabular-nums focus:outline-none focus:border-pine"
                />
              </div>
              <div className="md:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                  className="px-2.5 py-2 text-xs text-[#943333] hover:bg-[#F8E3E3] rounded-lg disabled:opacity-30"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-ink-muted">Estimasi Total Pengajuan:</span>
          <span className="text-xl font-bold tabular-nums text-pine">{formatRupiah(totalPreview)}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-pine text-surface text-sm font-semibold hover:bg-pine-hover disabled:opacity-50 transition"
        >
          {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Kirim Pengajuan'}
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-4 py-2.5 rounded-lg border border-line bg-surface text-ink text-sm font-medium hover:bg-surface-subtle transition"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
