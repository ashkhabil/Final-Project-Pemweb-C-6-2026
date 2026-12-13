# Final-Project-Pemweb-C-6-2026 — Sistem Pengajuan Anggaran Organisasi

Proyek Akhir Pemrograman Web (`ET234305`) — Semester 3, Departemen Teknologi Informasi ITS (Kelas C, Kelompok 6).

Aplikasi web terintegrasi (**React + Express + Prisma + PostgreSQL**) untuk mengelola proses pengajuan pembelian barang dan anggaran divisi organisasi/himpunan dari pengajuan hingga realisasi, lengkap dengan kontrol transisi status, validasi sisa anggaran, pencegahan aksi ganda, transaksi atomik (`prisma.$transaction`), audit log, dan dashboard monitoring.

## Kontribusi Anggota Kelompok
1. **Ashkhabil Abror Budihardjo (5027251049):** Database, Prisma Schema, Seed & Core Transaction
2. **Kaisar Hanif Pratama (5027241029)** Express API Master, Filter/Pagination & Dashboard
3. **Naila Anggun Eka Rizqy (5027251122):** Frontend React — Halaman Daftar & Detail Pengajuan
4. **Muhammad Salman Rifki Haq (5027251097):** Frontend React — Form Pengajuan, Dashboard & Dokumentasi
---

## Struktur Direktori

```text
sistem-pengajuan-anggaran/
├── docs/
│   ├── API_SPEC.md            # Spesifikasi lengkap endpoint Express
│   └── PEMBAGIAN_TUGAS.md     # Pembagian tugas 4 anggota & timeline 2 minggu
├── backend/                   # Express.js + Prisma + PostgreSQL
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

### 1. Backend (Express + Prisma)
```bash
cd backend
cp .env.example .env
# Isi DATABASE_URL dengan connection string PostgreSQL (lokal atau Neon)
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
Backend berjalan di `http://localhost:3000`.

### 2. Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173`.

---

## Dokumentasi Terkait
- [Spesifikasi Endpoint Express (API_SPEC.md)](./docs/API_SPEC.md)
- [Panduan Pembagian Tugas 4 Anggota (PEMBAGIAN_TUGAS.md)](./docs/PEMBAGIAN_TUGAS.md)
- [Graphic Standard Manual / GSM (GSM.md)](./docs/GSM.md)
- [Panduan Git & Contributors Workflow (GIT_WORKFLOW.md)](./docs/GIT_WORKFLOW.md)

---

