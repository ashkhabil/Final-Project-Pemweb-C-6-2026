# Spesifikasi Endpoint Express API

Base URL (lokal): `http://localhost:3000/api`  
Format request & response: `application/json`

---

## Standar Format Response

### Sukses
```json
{
  "success": true,
  "message": "Berhasil mengambil data",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Sisa anggaran Divisi Acara tidak mencukupi",
  "errors": []
}
```

Kode status HTTP yang digunakan:
- `200 OK`: Berhasil GET / PUT / PATCH / aksi status
- `201 Created`: Berhasil membuat data baru
- `400 Bad Request`: Validasi input gagal / transisi status tidak valid
- `404 Not Found`: Data tidak ditemukan
- `409 Conflict`: Aksi ganda / data sudah diproses / duplikat nama unik
- `422 Unprocessable Entity`: Melanggar aturan batas (misal anggaran tidak mencukupi)
- `500 Internal Server Error`: Kesalahan server

---

## 1. Master Data (Dropdown & CRUD)

### A. Divisi
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/divisi` | Ambil semua divisi (untuk dropdown & tabel master) |
| `POST` | `/api/divisi` | Tambah divisi baru (`nama`, `paguAnggaran`) |
| `PUT` | `/api/divisi/:id` | Ubah nama / pagu divisi |
| `DELETE` | `/api/divisi/:id` | Hapus divisi (ditolak jika sudah punya pengajuan) |

**Contoh Body `POST /api/divisi`:**
```json
{
  "nama": "Acara",
  "paguAnggaran": 10000000
}
```

### B. Kategori Barang
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/kategori` | Ambil semua kategori (untuk dropdown item) |
| `POST` | `/api/kategori` | Tambah kategori baru (`nama`) |
| `PUT` | `/api/kategori/:id` | Ubah nama kategori |
| `DELETE` | `/api/kategori/:id` | Hapus kategori |

### C. Tag (Relasi Many-to-Many)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/tags` | Ambil semua tag (untuk multi-select & filter) |
| `POST` | `/api/tags` | Tambah tag baru (`nama`) |
| `DELETE` | `/api/tags/:id` | Hapus tag |

---

## 2. Pengajuan (Proses Bisnis Utama)

### Daftar & CRUD Pengajuan
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/pengajuan` | Daftar pengajuan dengan **search, filter, sort, pagination** |
| `GET` | `/api/pengajuan/:id` | Detail 1 pengajuan beserta `divisi`, `items`, `tags`, dan `logs` |
| `POST` | `/api/pengajuan` | Buat pengajuan baru beserta banyak `items` & `tagIds` (dalam transaksi + log `CREATE`) |
| `PUT` | `/api/pengajuan/:id` | Edit pengajuan (hanya boleh saat status `DIAJUKAN`) |
| `DELETE` | `/api/pengajuan/:id` | Hapus pengajuan (hanya boleh saat status `DIAJUKAN`) |

#### Query Params untuk `GET /api/pengajuan`
| Param | Contoh | Keterangan |
| :--- | :--- | :--- |
| `search` | `?search=sound` | Cari di `kode`, `judul`, atau `namaBarang` |
| `status` | `?status=DIAJUKAN` | Filter status (`DIAJUKAN`, `DISETUJUI`, `DITOLAK`, `SELESAI`, `DIBATALKAN`) |
| `divisiId` | `?divisiId=1` | Filter berdasarkan divisi |
| `tagId` | `?tagId=2` | Filter berdasarkan tag (relasi M:N) |
| `sortBy` | `?sortBy=totalNominal` | `createdAt` (default), `totalNominal`, `judul`, `status` |
| `sortOrder` | `?sortOrder=desc` | `asc` atau `desc` |
| `page` | `?page=1` | Nomor halaman (default `1`) |
| `limit` | `?limit=5` | Jumlah item per halaman (default `5`) |

**Contoh Response `GET /api/pengajuan`:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "kode": "PR-2026-0001",
      "judul": "Kebutuhan Seminar Nasional",
      "status": "DIAJUKAN",
      "totalNominal": "3000000",
      "divisi": { "id": 1, "nama": "Acara", "sisaAnggaran": "5000000" },
      "tags": [{ "tag": { "id": 1, "nama": "Event Besar" } }],
      "_count": { "items": 2 },
      "createdAt": "2026-12-01T08:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 5,
    "totalData": 15,
    "totalPages": 3
  }
}
```

**Contoh Body `POST /api/pengajuan`:**
```json
{
  "judul": "Kebutuhan Seminar Nasional",
  "deskripsi": "Perlengkapan panggung dan konsumsi panitia",
  "divisiId": 1,
  "tagIds": [1, 2],
  "items": [
    {
      "kategoriId": 1,
      "namaBarang": "Sewa Sound System",
      "jumlah": 2,
      "hargaSatuan": 1000000
    },
    {
      "kategoriId": 2,
      "namaBarang": "Konsumsi Panitia",
      "jumlah": 50,
      "hargaSatuan": 20000
    }
  ]
}
```

---

### Aksi Perpindahan Status (Transaksi & Aturan Bisnis)
| Method | Endpoint | Transisi | Efek Transaksi (`$transaction`) |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/pengajuan/:id/approve` | `DIAJUKAN` → `DISETUJUI` | Cek status `DIAJUKAN`, hitung ulang total dari DB, cek `sisaAnggaran >= totalNominal`, kurangi `sisaAnggaran`, update status, tulis `LogAktivitas`. Rollback jika gagal. |
| `POST` | `/api/pengajuan/:id/reject` | `DIAJUKAN` → `DITOLAK` | Wajib body `{ "alasanPenolakan": "..." }`. Update status + alasan, tulis `LogAktivitas`. Saldo tidak berubah. |
| `POST` | `/api/pengajuan/:id/complete` | `DISETUJUI` → `SELESAI` | Update status jadi `SELESAI`, tulis `LogAktivitas`. |
| `POST` | `/api/pengajuan/:id/cancel` | `DISETUJUI` → `DIBATALKAN` | Update status jadi `DIBATALKAN`, **kembalikan `sisaAnggaran`** divisi, tulis `LogAktivitas`. |

---

## 3. Dashboard Monitoring

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/summary` | Ringkasan keseluruhan data (tidak terpengaruh pagination daftar). Mendukung query opsional `?divisiId=` dan `?tagId=`. |

**Contoh Response `GET /api/dashboard/summary`:**
```json
{
  "success": true,
  "data": {
    "totalPengajuan": 15,
    "totalNominalDisetujui": 18500000,
    "rekapStatus": [
      { "status": "DIAJUKAN", "jumlah": 5, "totalNominal": 7200000 },
      { "status": "DISETUJUI", "jumlah": 4, "totalNominal": 8500000 },
      { "status": "SELESAI", "jumlah": 3, "totalNominal": 10000000 },
      { "status": "DITOLAK", "jumlah": 2, "totalNominal": 4000000 },
      { "status": "DIBATALKAN", "jumlah": 1, "totalNominal": 1500000 }
    ],
    "rekapDivisi": [
      {
        "id": 1,
        "nama": "Acara",
        "paguAnggaran": 15000000,
        "sisaAnggaran": 6500000,
        "terpakai": 8500000,
        "jumlahPengajuan": 5
      }
    ],
    "aktivitasTerbaru": []
  }
}
```
