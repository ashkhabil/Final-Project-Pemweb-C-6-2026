/**
 * Controller Master Data (Divisi, Kategori, dan Tag).
 * Menangani operasi CRUD dasar untuk tabel referensi yang juga dipakai dropdown frontend.
 */
import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';

// === DIVISI ===

// Ambil seluruh divisi urut abjad beserta jumlah pengajuannya
export async function listDivisi(req, res, next) {
  try {
    const data = await prisma.divisi.findMany({
      orderBy: { nama: 'asc' },
      include: { _count: { select: { pengajuan: true } } },
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

// Tambah divisi baru; sisaAnggaran awal disamakan dengan paguAnggaran
export async function createDivisi(req, res, next) {
  try {
    const { nama, paguAnggaran } = req.body;
    if (!nama?.trim()) throw new AppError(400, 'Nama divisi wajib diisi.');
    const pagu = Number(paguAnggaran);
    if (Number.isNaN(pagu) || pagu < 0) throw new AppError(400, 'Pagu anggaran harus berupa angka >= 0.');

    const data = await prisma.divisi.create({
      data: { nama: nama.trim(), paguAnggaran: pagu, sisaAnggaran: pagu },
    });
    res.status(201).json({ success: true, message: 'Divisi berhasil ditambahkan.', data });
  } catch (err) {
    next(err);
  }
}

// Perbarui nama atau pagu divisi (menjaga agar pagu baru tidak lebih kecil dari dana yang sudah terpakai)
export async function updateDivisi(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { nama, paguAnggaran } = req.body;
    const existing = await prisma.divisi.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Divisi tidak ditemukan.');

    const updateData = {};
    if (nama?.trim()) updateData.nama = nama.trim();
    if (paguAnggaran !== undefined) {
      const paguBaru = Number(paguAnggaran);
      const terpakai = Number(existing.paguAnggaran) - Number(existing.sisaAnggaran);
      if (Number.isNaN(paguBaru) || paguBaru < terpakai) {
        throw new AppError(
          400,
          `Pagu baru tidak boleh lebih kecil dari anggaran terpakai (Rp ${terpakai.toLocaleString('id-ID')}).`
        );
      }
      updateData.paguAnggaran = paguBaru;
      updateData.sisaAnggaran = paguBaru - terpakai;
    }

    const data = await prisma.divisi.update({ where: { id }, data: updateData });
    res.json({ success: true, message: 'Divisi berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

// Hapus divisi (otomatis ditolak Prisma P2003 jika masih punya pengajuan)
export async function deleteDivisi(req, res, next) {
  try {
    const id = Number(req.params.id);
    await prisma.divisi.delete({ where: { id } });
    res.json({ success: true, message: 'Divisi berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

// === KATEGORI ===

// Ambil semua kategori barang untuk dropdown item
export async function listKategori(req, res, next) {
  try {
    const data = await prisma.kategori.findMany({ orderBy: { nama: 'asc' } });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

// Tambah kategori barang baru
export async function createKategori(req, res, next) {
  try {
    const { nama } = req.body;
    if (!nama?.trim()) throw new AppError(400, 'Nama kategori wajib diisi.');
    const data = await prisma.kategori.create({ data: { nama: nama.trim() } });
    res.status(201).json({ success: true, message: 'Kategori berhasil ditambahkan.', data });
  } catch (err) {
    next(err);
  }
}

// Ubah nama kategori
export async function updateKategori(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { nama } = req.body;
    if (!nama?.trim()) throw new AppError(400, 'Nama kategori wajib diisi.');
    const data = await prisma.kategori.update({ where: { id }, data: { nama: nama.trim() } });
    res.json({ success: true, message: 'Kategori berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

// Hapus kategori (ditolak jika masih dipakai oleh ItemPengajuan)
export async function deleteKategori(req, res, next) {
  try {
    const id = Number(req.params.id);
    await prisma.kategori.delete({ where: { id } });
    res.json({ success: true, message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

// === TAG (Relasi Many-to-Many dengan Pengajuan) ===

// Ambil semua tag untuk multi-select form & filter daftar
export async function listTags(req, res, next) {
  try {
    const data = await prisma.tag.findMany({ orderBy: { nama: 'asc' } });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

// Tambah tag baru
export async function createTag(req, res, next) {
  try {
    const { nama } = req.body;
    if (!nama?.trim()) throw new AppError(400, 'Nama tag wajib diisi.');
    const data = await prisma.tag.create({ data: { nama: nama.trim() } });
    res.status(201).json({ success: true, message: 'Tag berhasil ditambahkan.', data });
  } catch (err) {
    next(err);
  }
}

// Hapus tag (relasi di PengajuanTag ikut terhapus otomatis karena onDelete: Cascade)
export async function deleteTag(req, res, next) {
  try {
    const id = Number(req.params.id);
    await prisma.tag.delete({ where: { id } });
    res.json({ success: true, message: 'Tag berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}
