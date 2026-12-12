# Panduan Git & GitHub Workflow Kelompok (Agar Semua Tercatat di Contributors)

**Nama Repository:** `Final-Project-Pemweb-C-6-2026` (Monorepo: `frontend/` + `backend/` dalam 1 repo)

---

## Syarat Wajib Agar Nama Muncul di Tab "Contributors" GitHub
GitHub **hanya** menampilkan seseorang di daftar **Contributors** jika 3 syarat ini terpenuhi:
1. Email pada `git config user.email` **sama persis** dengan email yang terdaftar (dan terverifikasi) di akun GitHub masing-masing.
2. Commit dilakukan menggunakan akun tersebut (bukan akun teman).
3. Branch yang berisi commit tersebut sudah **di-merge ke branch utama (`main`)** melalui Pull Request (commit yang masih menggantung di branch lain belum dihitung sebagai contributor di `main`).

---

## Tahap 0 — Setup Awal oleh Ketua / Pemilik Repo (1 Kali Saja)

1. Buat repository baru di GitHub dengan nama **`Final-Project-Pemweb-C-6-2026`** (tanpa centang *Add a README*, karena proyek kita sudah punya `README.md`).
2. Push proyek awal ke branch `main`:
   ```powershell
   cd E:\Pemweb\sistem-pengajuan-anggaran
   git branch -M main
   git remote add origin https://github.com/<USERNAME_KETUA>/Final-Project-Pemweb-C-6-2026.git
   git push -u origin main
   ```
3. **Undang 3 anggota lain sebagai Collaborator:**
   - Buka repo di GitHub → **Settings** → **Collaborators** → **Add people** → masukkan username/email GitHub masing-masing anggota.
   - Minta semua anggota klik **Accept invitation** di email atau notifikasi GitHub mereka.

---

## Tahap 1 — Setup Pertama Kali oleh Masing-Masing Anggota

Setiap anggota menjalankan ini di laptop masing-masing:

### 1. Clone Repository
```powershell
git clone https://github.com/<USERNAME_KETUA>/Final-Project-Pemweb-C-6-2026.git
cd Final-Project-Pemweb-C-6-2026
```

### 2. Set Identitas Git (WAJIB pakai email akun GitHub sendiri!)
```powershell
git config user.name "Nama Lengkap / Username GitHub"
git config user.email "email-akun-github-kamu@gmail.com"
```
Cek ulang untuk memastikan sudah benar:
```powershell
git config --list | findstr user.
```

### 3. Setup `.env` Lokal (Jangan Pernah Commit `.env`!)
- Copy `backend/.env.example` → `backend/.env`, isi `DATABASE_URL` dan `DATABASE_URL_UNPOOLED` yang dibagikan ketua lewat chat grup privat.
- Copy `frontend/.env.example` → `frontend/.env`.
- Install dependensi:
  ```powershell
  cd backend && npm.cmd install
  cd ..\frontend && npm.cmd install
  ```

---

## Tahap 2 — Alur Kerja Harian (Branch → Commit → Push → Pull Request)

Gunakan nama branch sesuai peran di [PEMBAGIAN_TUGAS.md](./PEMBAGIAN_TUGAS.md):
- **Anggota 1:** `feat/db-transaction`
- **Anggota 2:** `feat/api-master-dashboard`
- **Anggota 3:** `feat/fe-list-detail`
- **Anggota 4:** `feat/fe-form-dashboard`

### Langkah Kerja per Anggota:
1. **Selalu mulai dari `main` terbaru:**
   ```powershell
   git checkout main
   git pull origin main
   ```
2. **Buat / pindah ke branch sendiri:**
   ```powershell
   git checkout -b feat/nama-fitur-kamu
   ```
   *(Kalau branch sudah pernah dibuat sebelumnya, cukup `git checkout feat/nama-fitur-kamu`)*
3. **Kerjakan perubahan pada file tugasmu**, lalu cek file yang berubah:
   ```powershell
   git status
   ```
   *Pastikan `.env`, `.env.local`, dan `.neon` TIDAK muncul di `git status`.*
4. **Stage & Commit dengan pesan yang jelas:**
   ```powershell
   git add .
   git commit -m "feat(frontend): tambah filter dan pagination halaman daftar pengajuan"
   ```
5. **Push branch ke GitHub:**
   ```powershell
   git push -u origin feat/nama-fitur-kamu
   ```
6. **Buat Pull Request (PR) di GitHub:**
   - Buka halaman repo di GitHub → klik tombol **Compare & pull request**.
   - Base: `main` ← Compare: `feat/nama-fitur-kamu`.
   - Tulis ringkasan perubahan → klik **Create pull request** → minta 1 teman review singkat → klik **Merge pull request**.

---

## Checklist Konfirmasi Sebelum Pengumpulan
- [ ] Buka halaman utama repo `Final-Project-Pemweb-C-6-2026` di GitHub.
- [ ] Cek panel kanan bagian **Contributors** — pastikan keempat anggota kelompok sudah tampil di sana.
- [ ] Cek tab **Insights → Contributors** untuk melihat riwayat commit masing-masing anggota.
- [ ] Pastikan file `.env` tidak ada di repository GitHub.
