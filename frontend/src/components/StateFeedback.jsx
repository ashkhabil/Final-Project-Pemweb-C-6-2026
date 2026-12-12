/**
 * Komponen umpan balik antarmuka (Loading, Error/Validasi API, dan Data Kosong).
 * Dipakai ulang di seluruh halaman untuk memenuhi ketentuan UX brief tugas.
 */

// Ditampilkan saat halaman sedang mengambil data dari backend
export function LoadingState({ message = 'Memuat data...' }) {
  return (
    <div className="bg-surface border border-line rounded-xl p-10 text-center text-ink-muted">
      <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-pine border-t-transparent mb-2" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

// Ditampilkan saat API mengembalikan error atau validasi bisnis gagal
export function ErrorAlert({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="bg-[#F8E3E3] border border-[#EBC4C4] text-[#943333] rounded-xl p-4 flex items-center justify-between gap-4">
      <p className="text-sm font-medium">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#9E3B33] text-surface hover:bg-[#822E27] transition"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}

// Ditampilkan saat query/filter tidak menemukan data apa pun
export function EmptyState({
  title = 'Data belum tersedia',
  description = 'Belum ada data yang sesuai dengan filter saat ini.',
}) {
  return (
    <div className="bg-surface border border-dashed border-line rounded-xl p-10 text-center">
      <p className="font-semibold text-ink">{title}</p>
      <p className="text-sm text-ink-muted mt-1">{description}</p>
    </div>
  );
}
