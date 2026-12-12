# Graphic Standard Manual (GSM) — Warm Paper & Deep Forest Pine

Panduan visual resmi untuk proyek **Final-Project-Pemweb-C-6-2026 (Sistem Pengajuan Anggaran Organisasi)**. Tema ini dirancang agar lembut di mata, tidak terlalu putih/silau, tetap *noticeable*, dan tidak terkesan generik.

---

## 1. Palet Warna (Token Tailwind di `frontend/src/index.css`)

### Warna Utama & Permukaan
| Peran | Hex | Token Tailwind | Pemakaian |
| :--- | :--- | :--- | :--- |
| **Canvas (BG)** | `#F3EFE7` | `bg-canvas` | Latar belakang halaman & header menyatu |
| **Surface (Card)** | `#FCFBF8` | `bg-surface` | Kartu, tabel, formulir (ivory lembut, bukan putih mentah) |
| **Surface Subtle** | `#ECE6DA` | `bg-surface-subtle` | Header tabel, hover baris, tombol sekunder soft |
| **Border / Garis** | `#E2DBD0` | `border-line` | Garis tepi kartu, input, pemisah tabel |
| **Primary (Brand)** | `#1F4E43` | `bg-pine` / `hover:bg-pine-hover` (`#163B32`) | Tombol utama, link, tab aktif, progress bar normal |
| **Primary Soft** | `#E1EFEA` | `bg-pine-soft text-pine` | Tag pill (`#EventBesar`), highlight lembut |
| **Accent** | `#C4633E` | `bg-terracotta` / `text-terracotta` | Titik aksen logo, peringatan serapan anggaran > 85% |
| **Teks Utama** | `#1E2421` | `text-ink` | Judul, angka KPI, teks utama |
| **Teks Sekunder** | `#5E6862` | `text-ink-muted` | Deskripsi, label, timestamp, kode |

### Warna Semantik Status (*Muted Palette*)
| Status | Background | Teks | Border |
| :--- | :--- | :--- | :--- |
| **`DIAJUKAN`** | `#FBF0D9` | `#8A5A16` | `#EED8A8` |
| **`DISETUJUI`** | `#E2EEF5` | `#1F4E68` | `#C3DCEB` |
| **`SELESAI`** | `#E1F0E8` | `#1E563F` | `#BFE0CE` |
| **`DITOLAK`** | `#F8E3E3` | `#943333` | `#EBC4C4` |
| **`DIBATALKAN`** | `#EAE6DF` | `#57524A` | `#D7D1C7` |

---

## 2. Tipografi & Format Angka
- **Font UI:** `DM Sans` (hangat, geometris, bersih).
- **Font Kode:** `JetBrains Mono` (`font-mono`) untuk kode pengajuan (`PR-2026-0001`).
- **Angka Keuangan:** Wajib `tabular-nums` dan `text-right` pada kolom nominal tabel agar digit sejajar vertikal.

---

## 3. Aturan Komponen
- **Navbar:** Menyatu dengan warna `bg-canvas` dan garis bawah tipis `border-line`, wordmark `anggar.` dengan titik aksen `text-terracotta`.
- **Radius:** Card/Tabel `rounded-xl`, Button/Input `rounded-lg`, Badge/Tag `rounded-full`.
- **Hierarki Tombol:**
  - Primary / Approve: `bg-pine hover:bg-pine-hover text-surface`
  - Reject / Danger: `bg-[#9E3B33] hover:bg-[#822E27] text-surface`
  - Warning / Cancel Refund: `bg-[#FBF0D9] border-[#EED8A8] text-[#8A5A16]`
  - Secondary: `bg-surface border-line text-ink hover:bg-surface-subtle`
- **Feedback States:** Wajib pakai komponen bersama di `src/components/StateFeedback.jsx` (`LoadingState`, `EmptyState`, `ErrorAlert`).
