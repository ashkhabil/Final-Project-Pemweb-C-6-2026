/**
 * Controller Pengajuan Anggaran.
 * Menangani HTTP request/response untuk daftar (search, filter, sort, pagination),
 * detail, CRUD, serta meneruskan aksi transisi status ke pengajuan.service.js.
 */
import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import * as pengajuanService from '../services/pengajuan.service.js';

// Whitelist kolom pengurutan agar tidak bisa disalahgunakan dari query parameter
const ALLOWED_SORT_FIELDS = ['createdAt', 'totalNominal', 'judul', 'status'];

/**
 * Ambil daftar pengajuan dengan dukungan pencarian, filter (status, divisi, tag),
 * pengurutan, dan pagination.
 */
export async function listPengajuan(req, res, next) {
  try {
    const {
      search = '',
      status = '',
      divisiId = '',
      tagId = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = '1',
      limit = '5',
    } = req.query;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 5));
    const safeSortBy = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
    const safeSortOrder = sortOrder === 'asc' ? 'asc' : 'desc';

    // Susun kondisi filter Prisma secara dinamis sesuai query yang dikirim
    const where = {};

    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { kode: { contains: q, mode: 'insensitive' } },
        { judul: { contains: q, mode: 'insensitive' } },
        { items: { some: { namaBarang: { contains: q, mode: 'insensitive' } } } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (divisiId && !Number.isNaN(Number(divisiId))) {
      where.divisiId = Number(divisiId);
    }

    // Filter lintas relasi Many-to-Many (Pengajuan -> PengajuanTag -> Tag)
    if (tagId && !Number.isNaN(Number(tagId))) {
      where.tags = { some: { tagId: Number(tagId) } };
    }

    // Jalankan count dan findMany secara paralel agar lebih cepat
    const [totalData, data] = await Promise.all([
      prisma.pengajuan.count({ where }),
      prisma.pengajuan.findMany({
        where,
        orderBy: { [safeSortBy]: safeSortOrder },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        include: {
          divisi: { select: { id: true, nama: true, sisaAnggaran: true } },
          tags: { include: { tag: true } },
          _count: { select: { items: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data,
      meta: {
        page: pageNum,
        limit: limitNum,
        totalData,
        totalPages: Math.max(1, Math.ceil(totalData / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}

// Ambil detail 1 pengajuan lengkap beserta divisi, daftar item, tag, dan riwayat log
export async function getPengajuanDetail(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError(400, 'ID pengajuan tidak valid.');

    const data = await prisma.pengajuan.findUnique({
      where: { id },
      include: {
        divisi: true,
        items: { include: { kategori: true }, orderBy: { id: 'asc' } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!data) throw new AppError(404, 'Pengajuan tidak ditemukan.');
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

// Buat pengajuan baru beserta item & tag melalui transaksi di service
export async function createPengajuan(req, res, next) {
  try {
    const data = await pengajuanService.createPengajuan(req.body);
    res.status(201).json({ success: true, message: 'Pengajuan berhasil dibuat.', data });
  } catch (err) {
    next(err);
  }
}

// Edit pengajuan (hanya diizinkan saat status masih DIAJUKAN)
export async function updatePengajuan(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await pengajuanService.updatePengajuan(id, req.body);
    res.json({ success: true, message: 'Pengajuan berhasil diperbarui.', data });
  } catch (err) {
    next(err);
  }
}

// Hapus pengajuan (hanya diizinkan saat status masih DIAJUKAN)
export async function deletePengajuan(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.pengajuan.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Pengajuan tidak ditemukan.');
    if (existing.status !== 'DIAJUKAN') {
      throw new AppError(409, `Pengajuan berstatus ${existing.status} tidak dapat dihapus.`);
    }

    await prisma.pengajuan.delete({ where: { id } });
    res.json({ success: true, message: 'Pengajuan berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

// Aksi Setujui (DIAJUKAN -> DISETUJUI + potong saldo divisi + log)
export async function approvePengajuan(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await pengajuanService.approvePengajuan(id);
    res.json({ success: true, message: 'Pengajuan berhasil disetujui dan saldo divisi terpotong.', data });
  } catch (err) {
    next(err);
  }
}

// Aksi Tolak (DIAJUKAN -> DITOLAK + simpan alasan + log)
export async function rejectPengajuan(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await pengajuanService.rejectPengajuan(id, req.body?.alasanPenolakan);
    res.json({ success: true, message: 'Pengajuan ditolak.', data });
  } catch (err) {
    next(err);
  }
}

// Aksi Selesaikan (DISETUJUI -> SELESAI + log)
export async function completePengajuan(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await pengajuanService.completePengajuan(id);
    res.json({ success: true, message: 'Pengajuan ditandai selesai.', data });
  } catch (err) {
    next(err);
  }
}

// Aksi Batalkan (DISETUJUI -> DIBATALKAN + kembalikan saldo divisi + log)
export async function cancelPengajuan(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = await pengajuanService.cancelPengajuan(id, req.body?.catatan);
    res.json({ success: true, message: 'Pengajuan dibatalkan dan saldo divisi dikembalikan.', data });
  } catch (err) {
    next(err);
  }
}
