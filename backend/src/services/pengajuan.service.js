import prisma from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';

// Timeout lebih longgar untuk interactive transaction ke cloud DB (Neon)
const TX_OPTIONS = { maxWait: 10000, timeout: 15000 };

/**
 * Helper validasi & kalkulasi item pengajuan dari input payload
 */
function prepareItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, 'Pengajuan minimal harus memiliki 1 item barang.');
  }

  const prepared = items.map((item, idx) => {
    const jumlah = Number(item.jumlah);
    const hargaSatuan = Number(item.hargaSatuan);
    const kategoriId = Number(item.kategoriId);

    if (!item.namaBarang?.trim()) {
      throw new AppError(400, `Nama barang pada baris ke-${idx + 1} wajib diisi.`);
    }
    if (!Number.isInteger(jumlah) || jumlah <= 0) {
      throw new AppError(400, `Jumlah pada baris ke-${idx + 1} harus bilangan bulat lebih dari 0.`);
    }
    if (Number.isNaN(hargaSatuan) || hargaSatuan <= 0) {
      throw new AppError(400, `Harga satuan pada baris ke-${idx + 1} harus lebih dari 0.`);
    }
    if (!Number.isInteger(kategoriId) || kategoriId <= 0) {
      throw new AppError(400, `Kategori pada baris ke-${idx + 1} wajib dipilih.`);
    }

    return {
      kategoriId,
      namaBarang: item.namaBarang.trim(),
      jumlah,
      hargaSatuan,
      subtotal: jumlah * hargaSatuan,
    };
  });

  const totalNominal = prepared.reduce((sum, item) => sum + item.subtotal, 0);
  return { prepared, totalNominal };
}

/**
 * Buat Pengajuan baru beserta ItemPengajuan, PengajuanTag (M:N), dan LogAktivitas dalam 1 transaksi
 */
export async function createPengajuan({ judul, deskripsi, divisiId, tagIds = [], items }) {
  if (!judul?.trim()) throw new AppError(400, 'Judul pengajuan wajib diisi.');
  const divId = Number(divisiId);
  if (!Number.isInteger(divId) || divId <= 0) throw new AppError(400, 'Divisi wajib dipilih.');

  const { prepared, totalNominal } = prepareItems(items);
  const uniqueTagIds = [...new Set(tagIds.map(Number).filter((n) => Number.isInteger(n) && n > 0))];

  return prisma.$transaction(async (tx) => {
    const divisi = await tx.divisi.findUnique({ where: { id: divId } });
    if (!divisi) throw new AppError(404, 'Divisi tidak ditemukan.');

    const count = await tx.pengajuan.count();
    const kode = `PR-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}-${Date.now().toString().slice(-3)}`;

    const created = await tx.pengajuan.create({
      data: {
        kode,
        judul: judul.trim(),
        deskripsi: deskripsi?.trim() || null,
        divisiId: divId,
        status: 'DIAJUKAN',
        totalNominal,
        items: { create: prepared },
        tags: { create: uniqueTagIds.map((tagId) => ({ tagId })) },
        logs: {
          create: {
            aksi: 'CREATE',
            statusLama: null,
            statusBaru: 'DIAJUKAN',
            catatan: `Pengajuan baru dibuat dengan ${prepared.length} item (Total Rp ${totalNominal.toLocaleString('id-ID')}).`,
          },
        },
      },
      include: {
        divisi: true,
        items: { include: { kategori: true } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });

    return created;
  }, TX_OPTIONS);
}

/**
 * Update Pengajuan — HANYA diizinkan jika status masih DIAJUKAN
 */
export async function updatePengajuan(id, { judul, deskripsi, divisiId, tagIds = [], items }) {
  if (!judul?.trim()) throw new AppError(400, 'Judul pengajuan wajib diisi.');
  const divId = Number(divisiId);
  if (!Number.isInteger(divId) || divId <= 0) throw new AppError(400, 'Divisi wajib dipilih.');

  const { prepared, totalNominal } = prepareItems(items);
  const uniqueTagIds = [...new Set(tagIds.map(Number).filter((n) => Number.isInteger(n) && n > 0))];

  return prisma.$transaction(async (tx) => {
    const existing = await tx.pengajuan.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Pengajuan tidak ditemukan.');

    // Aturan 1: Batasi tindakan berdasarkan status
    if (existing.status !== 'DIAJUKAN') {
      throw new AppError(409, `Pengajuan berstatus ${existing.status} tidak dapat diubah.`);
    }

    await tx.itemPengajuan.deleteMany({ where: { pengajuanId: id } });
    await tx.pengajuanTag.deleteMany({ where: { pengajuanId: id } });

    return tx.pengajuan.update({
      where: { id },
      data: {
        judul: judul.trim(),
        deskripsi: deskripsi?.trim() || null,
        divisiId: divId,
        totalNominal,
        items: { create: prepared },
        tags: { create: uniqueTagIds.map((tagId) => ({ tagId })) },
        logs: {
          create: {
            aksi: 'UPDATE',
            statusLama: 'DIAJUKAN',
            statusBaru: 'DIAJUKAN',
            catatan: `Data pengajuan diperbarui (Total baru Rp ${totalNominal.toLocaleString('id-ID')}).`,
          },
        },
      },
      include: {
        divisi: true,
        items: { include: { kategori: true } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }, TX_OPTIONS);
}

/**
 * TRANSAKSI INTI 1: SETUJUI PENGAJUAN (DIAJUKAN -> DISETUJUI)
 * Menerapkan 3 aturan bisnis wajib + rollback atomik + pencatatan log:
 * 1. Batasi perpindahan status (hanya dari DIAJUKAN)
 * 2. Periksa batas berdasarkan data tersimpan (hitung ulang item & cek sisaAnggaran Divisi)
 * 3. Cegah tindakan ganda (atomic conditional updateMany where status: 'DIAJUKAN')
 */
export async function approvePengajuan(id) {
  return prisma.$transaction(async (tx) => {
    const pengajuan = await tx.pengajuan.findUnique({
      where: { id },
      include: { items: true, divisi: true },
    });

    if (!pengajuan) throw new AppError(404, 'Pengajuan tidak ditemukan.');

    // Aturan 1 & 3: Cek status & cegah double-approve
    if (pengajuan.status !== 'DIAJUKAN') {
      throw new AppError(
        409,
        `Pengajuan tidak dapat disetujui karena status saat ini adalah ${pengajuan.status}.`
      );
    }

    // Aturan 2: Hitung ulang total dari item tersimpan di DB & cek sisa anggaran divisi
    const totalAktual = pengajuan.items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    const sisaAnggaran = Number(pengajuan.divisi.sisaAnggaran);

    if (totalAktual <= 0) {
      throw new AppError(400, 'Pengajuan tidak memiliki nominal item yang valid.');
    }

    if (sisaAnggaran < totalAktual) {
      throw new AppError(
        422,
        `Sisa anggaran Divisi ${pengajuan.divisi.nama} (Rp ${sisaAnggaran.toLocaleString('id-ID')}) tidak mencukupi untuk total pengajuan Rp ${totalAktual.toLocaleString('id-ID')}.`
      );
    }

    // Atomic guard untuk mencegah race condition / double-approve bersamaan
    const updated = await tx.pengajuan.updateMany({
      where: { id, status: 'DIAJUKAN' },
      data: { status: 'DISETUJUI', totalNominal: totalAktual },
    });

    if (updated.count === 0) {
      throw new AppError(409, 'Pengajuan sudah diproses oleh permintaan lain.');
    }

    // Kurangi sisaAnggaran divisi
    await tx.divisi.update({
      where: { id: pengajuan.divisiId },
      data: { sisaAnggaran: sisaAnggaran - totalAktual },
    });

    // Catat log aktivitas dalam transaksi yang sama
    await tx.logAktivitas.create({
      data: {
        pengajuanId: id,
        aksi: 'APPROVE',
        statusLama: 'DIAJUKAN',
        statusBaru: 'DISETUJUI',
        catatan: `Disetujui. Sisa anggaran Divisi ${pengajuan.divisi.nama} dipotong Rp ${totalAktual.toLocaleString('id-ID')}.`,
      },
    });

    return tx.pengajuan.findUnique({
      where: { id },
      include: {
        divisi: true,
        items: { include: { kategori: true } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }, TX_OPTIONS);
}

/**
 * TOLAK PENGAJUAN (DIAJUKAN -> DITOLAK)
 */
export async function rejectPengajuan(id, alasanPenolakan) {
  if (!alasanPenolakan?.trim()) {
    throw new AppError(400, 'Alasan penolakan wajib diisi.');
  }

  return prisma.$transaction(async (tx) => {
    const pengajuan = await tx.pengajuan.findUnique({ where: { id } });
    if (!pengajuan) throw new AppError(404, 'Pengajuan tidak ditemukan.');

    if (pengajuan.status !== 'DIAJUKAN') {
      throw new AppError(409, `Pengajuan berstatus ${pengajuan.status} tidak dapat ditolak.`);
    }

    const updated = await tx.pengajuan.updateMany({
      where: { id, status: 'DIAJUKAN' },
      data: { status: 'DITOLAK', alasanPenolakan: alasanPenolakan.trim() },
    });

    if (updated.count === 0) {
      throw new AppError(409, 'Pengajuan sudah diproses oleh permintaan lain.');
    }

    await tx.logAktivitas.create({
      data: {
        pengajuanId: id,
        aksi: 'REJECT',
        statusLama: 'DIAJUKAN',
        statusBaru: 'DITOLAK',
        catatan: `Ditolak: ${alasanPenolakan.trim()}`,
      },
    });

    return tx.pengajuan.findUnique({
      where: { id },
      include: {
        divisi: true,
        items: { include: { kategori: true } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }, TX_OPTIONS);
}

/**
 * SELESAIKAN PENGAJUAN (DISETUJUI -> SELESAI)
 */
export async function completePengajuan(id) {
  return prisma.$transaction(async (tx) => {
    const pengajuan = await tx.pengajuan.findUnique({ where: { id } });
    if (!pengajuan) throw new AppError(404, 'Pengajuan tidak ditemukan.');

    if (pengajuan.status !== 'DISETUJUI') {
      throw new AppError(409, `Hanya pengajuan berstatus DISETUJUI yang dapat diselesaikan.`);
    }

    const updated = await tx.pengajuan.updateMany({
      where: { id, status: 'DISETUJUI' },
      data: { status: 'SELESAI' },
    });

    if (updated.count === 0) {
      throw new AppError(409, 'Pengajuan sudah diproses oleh permintaan lain.');
    }

    await tx.logAktivitas.create({
      data: {
        pengajuanId: id,
        aksi: 'COMPLETE',
        statusLama: 'DISETUJUI',
        statusBaru: 'SELESAI',
        catatan: 'Realisasi pembelian barang telah selesai.',
      },
    });

    return tx.pengajuan.findUnique({
      where: { id },
      include: {
        divisi: true,
        items: { include: { kategori: true } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }, TX_OPTIONS);
}

/**
 * TRANSAKSI INTI 2: BATALKAN PENGAJUAN DISETUJUI (DISETUJUI -> DIBATALKAN + REFUND SALDO)
 */
export async function cancelPengajuan(id, catatan = '') {
  return prisma.$transaction(async (tx) => {
    const pengajuan = await tx.pengajuan.findUnique({
      where: { id },
      include: { divisi: true },
    });

    if (!pengajuan) throw new AppError(404, 'Pengajuan tidak ditemukan.');

    if (pengajuan.status !== 'DISETUJUI') {
      throw new AppError(409, 'Hanya pengajuan berstatus DISETUJUI yang dapat dibatalkan untuk pengembalian saldo.');
    }

    const updated = await tx.pengajuan.updateMany({
      where: { id, status: 'DISETUJUI' },
      data: { status: 'DIBATALKAN' },
    });

    if (updated.count === 0) {
      throw new AppError(409, 'Pengajuan sudah diproses oleh permintaan lain.');
    }

    const nominalRefund = Number(pengajuan.totalNominal);
    const sisaBaru = Number(pengajuan.divisi.sisaAnggaran) + nominalRefund;

    await tx.divisi.update({
      where: { id: pengajuan.divisiId },
      data: { sisaAnggaran: sisaBaru },
    });

    await tx.logAktivitas.create({
      data: {
        pengajuanId: id,
        aksi: 'CANCEL',
        statusLama: 'DISETUJUI',
        statusBaru: 'DIBATALKAN',
        catatan: `Dibatalkan. Saldo Rp ${nominalRefund.toLocaleString('id-ID')} dikembalikan ke Divisi ${pengajuan.divisi.nama}. ${catatan}`.trim(),
      },
    });

    return tx.pengajuan.findUnique({
      where: { id },
      include: {
        divisi: true,
        items: { include: { kategori: true } },
        tags: { include: { tag: true } },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }, TX_OPTIONS);
}
