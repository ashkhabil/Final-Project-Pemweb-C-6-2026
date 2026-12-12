# Panduan Pembagian Tugas Kelompok (4 Mahasiswa)

**Proyek:** Sistem Pengajuan Anggaran & Pembelian Barang Organisasi  
**Durasi:** 2 Minggu (Akhir Minggu ke-14 → Demo Localhost Minggu ke-16)  
**Bobot Nilai:** 75 poin kelompok (Analisis 25, Pemodelan 30, Implementasi & Uji 20) + **25 poin individu (Pemahaman Kode)**

---

## Ringkasan Pembagian Peran

| Anggota | Peran Utama | Area File yang Dimiliki | Fokus Penilaian |
| :--- | :--- | :--- | :--- |
| **Anggota 1** | Database & Core Transaction | `backend/prisma/*`, `backend/src/services/pengajuan.service.js`, `backend/src/middlewares/errorHandler.js` | ERD, relasi induk-detail + M:N, 3 aturan bisnis, `$transaction` + rollback |
| **Anggota 2** | Express API Master, Query & Dashboard | `backend/src/controllers/*`, `backend/src/routes/*` | CRUD, search, filter, sort, pagination, endpoint dropdown & agregasi dashboard |
| **Anggota 3** | Frontend Daftar & Detail Pengajuan | `frontend/src/pages/PengajuanListPage.jsx`, `PengajuanDetailPage.jsx`, `components/*` | React Router (`/pengajuan/:id`), filter/pagination, aksi tombol status, error/loading/empty state |
| **Anggota 4** | Frontend Form, Dashboard & QA/Docs | `frontend/src/pages/PengajuanFormPage.jsx`, `DashboardPage.jsx`, `MasterDataPage.jsx`, `README.md` | Form dinamis multi-item & multi-tag, dashboard auto-refresh, bukti 3 skenario uji |

---

## Checklist Detail per Anggota

### Anggota 1 — Database, Seed & Transaksi Inti
- [ ] Setup database PostgreSQL (lokal atau Neon) dan bagikan konfigurasi `.env` ke tim.
- [ ] Pastikan `prisma/schema.prisma` berjalan mulus (`npx prisma migrate dev`).
- [ ] Lengkapi `prisma/seed.js` minimal **15 data pengajuan** tersebar di berbagai status & divisi (penting agar pagination 3 halaman bisa didemokan).
- [ ] Uji semua metode di `pengajuan.service.js`:
  - `approvePengajuan`: cek status `DIAJUKAN`, hitung ulang total dari `ItemPengajuan`, cek `sisaAnggaran`, kurangi saldo, tulis `LogAktivitas` dalam 1 `$transaction`.
  - `rejectPengajuan`: wajib `alasanPenolakan`, tulis log.
  - `completePengajuan`: hanya dari `DISETUJUI`, tulis log.
  - `cancelPengajuan`: hanya dari `DISETUJUI`, kembalikan saldo divisi, tulis log.
- [ ] Uji *negative cases* lewat Postman/Thunder Client (saldo kurang → rollback; double-approve → `409 Conflict`).

### Anggota 2 — Express API (Master, Filter/Pagination & Dashboard)
- [ ] Implementasikan & uji CRUD Master Data (`/api/divisi`, `/api/kategori`, `/api/tags`).
- [ ] Pastikan `GET /api/pengajuan` mendukung kombinasi:
  - `search` (kode, judul, nama barang)
  - `status`, `divisiId`, `tagId`
  - `sortBy` & `sortOrder`
  - `page` & `limit` (mengembalikan `meta: { page, limit, totalData, totalPages }`)
- [ ] Pastikan `GET /api/dashboard/summary` menghitung agregasi dari **seluruh database** (gunakan `prisma.pengajuan.groupBy` / `aggregate`), bukan hanya 1 halaman.
- [ ] Pastikan semua error validasi mengembalikan pesan bahasa Indonesia yang jelas untuk ditampilkan di frontend.

### Anggota 3 — Frontend React (Daftar, Detail & Aksi Status)
- [ ] Selesaikan `PengajuanListPage.jsx`:
  - Input pencarian + dropdown filter `Divisi`, `Status`, `Tag` (semua pilihan diambil dari backend API).
  - Kontrol urutan (`Terbaru`, `Nominal Tertinggi`, `Nominal Terendah`) dan tombol Pagination.
  - Tangani **loading state**, **empty state**, dan **error state**.
- [ ] Selesaikan `PengajuanDetailPage.jsx` (`/pengajuan/:id`):
  - Tampilkan info induk, tabel `ItemPengajuan`, badge `Tag`, dan timeline `LogAktivitas`.
  - Tampilkan tombol aksi sesuai status saat ini (`Setujui` & `Tolak` hanya muncul saat `DIAJUKAN`; `Selesaikan` & `Batalkan` hanya saat `DISETUJUI`).
  - Modal/input alasan penolakan saat klik `Tolak`, dan tampilkan pesan error dari API jika approval gagal (misal saldo tidak cukup).

### Anggota 4 — Frontend React (Form, Dashboard & Dokumentasi)
- [ ] Selesaikan `PengajuanFormPage.jsx` (Buat & Edit pengajuan):
  - Dropdown `Divisi`, multi-pilih `Tag`, dan baris item dinamis (tambah/hapus baris `ItemPengajuan` dengan dropdown `Kategori`).
  - Hitung preview total nominal di UI, lalu kirim ke API dan tampilkan error validasi dari backend jika ada.
- [ ] Selesaikan `DashboardPage.jsx`:
  - Kartu ringkasan jumlah & nominal per status.
  - Tabel/progress bar serapan anggaran per divisi (`paguAnggaran`, `terpakai`, `sisaAnggaran`).
  - Auto-refresh (misal `setInterval` tiap 10–15 detik atau tombol refresh + auto-fetch saat halaman dibuka).
- [ ] Lengkapi `MasterDataPage.jsx` (CRUD ringan Divisi, Kategori, Tag).
- [ ] Rapikan `README.md`: analisis masalah, ERD, cara run, kontribusi masing-masing anggota, dan **screenshot 3 skenario uji**.

---

## Timeline Kerja 2 Minggu

| Waktu | Target Milestone |
| :--- | :--- |
| **Hari 1–2 (Akhir Minggu 14)** | Setup repo Git (branch `main` + branch per fitur), jalankan PostgreSQL + Prisma migrate + seed. Semua anggota sudah bisa run lokal. |
| **Hari 3–6 (Minggu 15 Awal)** | **Backend selesai 100%** (Anggota 1 & 2). Sementara itu Anggota 3 & 4 membangun UI React dan menyambungkan ke endpoint yang sudah jadi. |
| **Hari 7–10 (Minggu 15 Akhir)** | Integrasi penuh Frontend ↔ Backend. Uji semua alur CRUD, filter/pagination, dan aksi transaksi status. |
| **Hari 11–12 (Minggu 16 Awal)** | Pengujian 3 skenario wajib (positive case, negative cases, verifikasi dashboard lintas halaman), ambil screenshot, tulis `README.md`. |
| **Hari 13–14 (Sebelum Demo)** | **Sesi Bedah Kode Internal!** Setiap anggota wajib menjelaskan ulang kode milik anggota lain (terutama `$transaction`, `schema.prisma`, dan `useEffect`/Fetch API) untuk mengamankan **25 poin pemahaman kode individu**. |

---

## Aturan Git Sederhana (Agar Tidak Konflik)
1. Jangan langsung push ke `main`. Buat branch per fitur:
   - `feat/db-transaction` (Anggota 1)
   - `feat/api-master-dashboard` (Anggota 2)
   - `feat/fe-list-detail` (Anggota 3)
   - `feat/fe-form-dashboard` (Anggota 4)
2. Pull dari `main` setiap hari sebelum mulai ngoding.
3. Lakukan Pull Request & review singkat sebelum merge ke `main`.
