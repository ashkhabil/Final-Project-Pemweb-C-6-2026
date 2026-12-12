/**
 * Controller Dashboard Monitoring.
 * Menghitung agregasi langsung di database (groupBy) agar angka rekap selalu cocok
 * dengan seluruh data yang tersimpan, termasuk data di halaman pagination lain.
 */
import prisma from '../lib/prisma.js';

// Daftar urutan baku status agar kartu di dashboard selalu tampil lengkap meski jumlahnya 0
const ALL_STATUSES = ['DIAJUKAN', 'DISETUJUI', 'SELESAI', 'DITOLAK', 'DIBATALKAN'];

export async function getDashboardSummary(req, res, next) {
  try {
    const { divisiId = '', tagId = '' } = req.query;

    const where = {};
    if (divisiId && !Number.isNaN(Number(divisiId))) {
      where.divisiId = Number(divisiId);
    }
    if (tagId && !Number.isNaN(Number(tagId))) {
      where.tags = { some: { tagId: Number(tagId) } };
    }

    // Ambil 3 sumber data dashboard secara paralel: rekap status, data divisi, dan 8 log terakhir
    const [groupedStatus, divisiList, aktivitasTerbaru] = await Promise.all([
      prisma.pengajuan.groupBy({
        by: ['status'],
        where,
        _count: { _all: true },
        _sum: { totalNominal: true },
      }),
      prisma.divisi.findMany({
        orderBy: { nama: 'asc' },
        include: {
          _count: { select: { pengajuan: true } },
        },
      }),
      prisma.logAktivitas.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          pengajuan: { select: { id: true, kode: true, judul: true } },
        },
      }),
    ]);

    // Petakan hasil groupBy ke seluruh daftar status (isi 0 jika belum ada data pada status tsb)
    const statusMap = new Map(groupedStatus.map((g) => [g.status, g]));
    const rekapStatus = ALL_STATUSES.map((status) => {
      const row = statusMap.get(status);
      return {
        status,
        jumlah: row?._count?._all || 0,
        totalNominal: Number(row?._sum?.totalNominal || 0),
      };
    });

    const totalPengajuan = rekapStatus.reduce((acc, s) => acc + s.jumlah, 0);
    const totalNominalDisetujui = rekapStatus
      .filter((s) => s.status === 'DISETUJUI' || s.status === 'SELESAI')
      .reduce((acc, s) => acc + s.totalNominal, 0);

    // Hitung dana terpakai = paguAnggaran - sisaAnggaran untuk progress bar serapan divisi
    const rekapDivisi = divisiList.map((d) => {
      const pagu = Number(d.paguAnggaran);
      const sisa = Number(d.sisaAnggaran);
      return {
        id: d.id,
        nama: d.nama,
        paguAnggaran: pagu,
        sisaAnggaran: sisa,
        terpakai: pagu - sisa,
        jumlahPengajuan: d._count.pengajuan,
      };
    });

    res.json({
      success: true,
      data: {
        totalPengajuan,
        totalNominalDisetujui,
        rekapStatus,
        rekapDivisi,
        aktivitasTerbaru,
      },
    });
  } catch (err) {
    next(err);
  }
}
