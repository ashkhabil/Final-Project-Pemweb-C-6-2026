# Final-Project-Pemweb-C-6-2026 — DuitOrganisasi

Proyek Akhir Pemrograman Web (`ET234305`) — Semester 3, Departemen Teknologi Informasi ITS (Kelas C, Kelompok 6).

**DuitOrganisasi** adalah aplikasi web terintegrasi (**React + Express + Prisma + Neon PostgreSQL**) untuk mengelola proses pengajuan pembelian barang dan anggaran divisi organisasi/himpunan dari pengajuan hingga realisasi, lengkap dengan kontrol transisi status, validasi sisa anggaran, pencegahan aksi ganda, transaksi atomik (`prisma.$transaction`), audit log, dan dashboard monitoring.

---

## Kontribusi Anggota Kelompok
| No | Nama & NRP | Peran & Kontribusi |
| :---: | :--- | :--- |
| 1 | **Ashkhabil Abror Budihardjo** (`5027251049`) | Database PostgreSQL/Neon, Prisma Schema, Seed & Core Transaction (`pengajuan.service.js`) |
| 2 | **Kaisar Hanif Pratama** (`5027241029`) | Express API Master Data, Filter/Sort/Pagination & Agregasi Dashboard |
| 3 | **Naila Anggun Eka Rizqy** (`5027251122`) | Frontend React — Halaman Daftar Pengajuan, Detail Pengajuan & Aksi Status |
| 4 | **Muhammad Salman Rifki Haq** (`5027251097`) | Frontend React — Form Multi-Item/Tag, Dashboard Monitoring, Master Data & Dokumentasi |

---

## Analisis Masalah & Kebutuhan Pengguna

* **Pengguna Aplikasi:**
  1. **Pengurus Divisi** (Acara, Perlengkapan, Humas & Publikasi, Riset & Teknologi) sebagai pihak pengaju kebutuhan barang dan anggaran.
  2. **Bendahara / Pengurus Inti** sebagai pihak verifikator yang menyetujui, menolak, menyelesaikan, atau membatalkan pengajuan serta memantau serapan kas.
* **Permasalahan:** Pencatatan pengajuan anggaran organisasi sering tersebar di chat dan spreadsheet terpisah, sehingga sisa pagu tiap divisi tidak terpantau *real-time*, rawan persetujuan melebihi anggaran (*overbudget*), dan rawan aksi ganda yang memotong kas lebih dari sekali.
* **Solusi & Hasil yang Dicapai:** Satu alur bisnis terintegrasi dari pengajuan hingga realisasi dengan pemotongan/pengembalian saldo anggaran otomatis dalam satu transaksi basis data atomik disertai riwayat log aktivitas.

### Alur Status & Aturan Bisnis
```mermaid
stateDiagram-v2
    [*] --> DIAJUKAN : Buat Pengajuan
    DIAJUKAN --> DISETUJUI : Setujui (Potong Saldo + Log)
    DIAJUKAN --> DITOLAK : Tolak (Wajib Alasan + Log)
    DISETUJUI --> SELESAI : Realisasi Selesai (+ Log)
    DISETUJUI --> DIBATALKAN : Batalkan (Refund Saldo + Log)
    DITOLAK --> [*]
    SELESAI --> [*]
    DIBATALKAN --> [*]
```

* **3 Aturan Bisnis di Backend:**
  1. **Batasi perpindahan status:** Edit, Hapus, Setujui, dan Tolak hanya diizinkan pada status `DIAJUKAN`; Selesaikan dan Batalkan hanya pada status `DISETUJUI`. Status `DITOLAK`, `SELESAI`, dan `DIBATALKAN` bersifat final.
  2. **Periksa batas berdasarkan data tersimpan:** Saat persetujuan, backend menghitung ulang total nominal dari `ItemPengajuan` di database dan membandingkannya dengan `divisi.sisaAnggaran`. Jika tidak cukup, dikembalikan HTTP `422` dan seluruh transaksi di-*rollback*.
  3. **Cegah tindakan ganda:** Menggunakan *atomic conditional update* (`updateMany` dengan syarat `status: 'DIAJUKAN'`). Permintaan persetujuan berulang ditolak dengan HTTP `409 Conflict` sehingga saldo tidak pernah terpotong dua kali.

---

## Struktur Direktori

```text
Final-Project-Pemweb-C-6-2026/
├── docs/
│   ├── API_SPEC.md            # Spesifikasi lengkap endpoint Express
│   ├── PEMBAGIAN_TUGAS.md     # Pembagian tugas 4 anggota & timeline
│   ├── GSM.md                 # Graphic Standard Manual (Warm Paper & Deep Forest Pine)
│   └── GIT_WORKFLOW.md        # Panduan kolaborasi Git & Contributors
├── backend/                   # Express.js + Prisma + Neon PostgreSQL
└── frontend/                  # React + Vite + React Router + Tailwind CSS
```

---

## ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    DIVISI ||--o{ PENGAJUAN : "mengajukan"
    PENGAJUAN ||--|{ ITEM_PENGAJUAN : "memiliki"
    KATEGORI ||--o{ ITEM_PENGAJUAN : "mengelompokkan"
    PENGAJUAN ||--o{ PENGAJUAN_TAG : "memiliki"
    TAG ||--o{ PENGAJUAN_TAG : "digunakan_pada"
    PENGAJUAN ||--o{ LOG_AKTIVITAS : "mencatat"

    DIVISI {
        int id PK
        string nama UK
        decimal paguAnggaran
        decimal sisaAnggaran
    }
    KATEGORI {
        int id PK
        string nama UK
    }
    TAG {
        int id PK
        string nama UK
    }
    PENGAJUAN {
        int id PK
        string kode UK
        string judul
        int divisiId FK
        enum status
        decimal totalNominal
        string alasanPenolakan
    }
    ITEM_PENGAJUAN {
        int id PK
        int pengajuanId FK
        int kategoriId FK
        string namaBarang
        int jumlah
        decimal hargaSatuan
        decimal subtotal
    }
    PENGAJUAN_TAG {
        int pengajuanId PK, FK
        int tagId PK, FK
    }
    LOG_AKTIVITAS {
        int id PK
        int pengajuanId FK
        string aksi
        string statusLama
        string statusBaru
        string catatan
    }
```

---

## Cara Menjalankan Aplikasi (Localhost)

### 1. Backend (Express + Prisma + Neon PostgreSQL)
```bash
cd backend
cp .env.example .env
# Isi DATABASE_URL (pooled) & DATABASE_URL_UNPOOLED (direct) dari PostgreSQL / Neon
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
Backend berjalan di `http://localhost:3000`.

### 2. Frontend (React + Vite + Tailwind CSS)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173`.

---

## Bukti Pengujian (3 Skenario Uji) & Tangkapan Layar

*(Tambahkan file screenshot ke folder `docs/screenshots/` lalu tautkan di bawah ini sebelum pengumpulan)*

### 1. Alur Berhasil (*Positive Case*)
- Membuat pengajuan multi-item + multi-tag → status `DIAJUKAN` → klik **Setujui** → status `DISETUJUI`, `sisaAnggaran` berkurang atomik, log `APPROVE` tercatat → klik **Tandai Selesai** → status `SELESAI`.
- `![Alur Berhasil](./docs/screenshots/01-alur-berhasil.png)`

### 2. *Negative Cases* (Rollback Overbudget, Validasi, & Cegah Aksi Ganda)
- **Overbudget Rollback:** Menyetujui pengajuan melebihi sisa anggaran divisi → ditolak HTTP `422`, status tetap `DIAJUKAN`, saldo divisi tidak berubah, tidak ada log `APPROVE`.
- **Double Approve:** Mengirim persetujuan ulang pada pengajuan yang sudah `DISETUJUI` → ditolak HTTP `409 Conflict`, saldo tidak terpotong dua kali.
- **Tolak & Validasi:** Penolakan tanpa alasan ditolak HTTP `400`; setelah diisi alasan, status berubah menjadi `DITOLAK`.
- `![Negative Case Overbudget & Double Approve](./docs/screenshots/02-negative-case.png)`

### 3. Dashboard Sesuai Data (Lintas Halaman & Filter)
- Rekap 5 kartu status di Dashboard Monitoring (termasuk saat difilter berdasarkan Divisi/Tag) cocok 100% dengan seluruh data di halaman Daftar Pengajuan lintas halaman pagination, dan ter-update otomatis setiap 10 detik.
- `![Dashboard Monitoring](./docs/screenshots/03-dashboard-monitoring.png)`

---

## Dokumentasi Terkait
- [Spesifikasi Endpoint Express (API_SPEC.md)](./docs/API_SPEC.md)
- [Panduan Pembagian Tugas 4 Anggota (PEMBAGIAN_TUGAS.md)](./docs/PEMBAGIAN_TUGAS.md)
- [Graphic Standard Manual / GSM (GSM.md)](./docs/GSM.md)
- [Panduan Git & Contributors Workflow (GIT_WORKFLOW.md)](./docs/GIT_WORKFLOW.md)
