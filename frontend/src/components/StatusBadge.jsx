/**
 * Komponen badge status reusable agar warna 5 status pengajuan
 * selalu konsisten di Dashboard, Daftar, Detail, dan Log Aktivitas.
 */
const STATUS_STYLE = {
  DIAJUKAN: 'bg-[#FBF0D9] text-[#8A5A16] border-[#EED8A8]',
  DISETUJUI: 'bg-[#E2EEF5] text-[#1F4E68] border-[#C3DCEB]',
  SELESAI: 'bg-[#E1F0E8] text-[#1E563F] border-[#BFE0CE]',
  DITOLAK: 'bg-[#F8E3E3] text-[#943333] border-[#EBC4C4]',
  DIBATALKAN: 'bg-[#EAE6DF] text-[#57524A] border-[#D7D1C7]',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLE[status] || 'bg-surface-subtle text-ink-muted border-line';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status}
    </span>
  );
}
