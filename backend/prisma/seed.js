import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Memulai seeding database...');

  // Bersihkan data lama agar seed idempoten
  await prisma.logAktivitas.deleteMany();
  await prisma.pengajuanTag.deleteMany();
  await prisma.itemPengajuan.deleteMany();
  await prisma.pengajuan.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.kategori.deleteMany();
  await prisma.divisi.deleteMany();
  await prisma.user.deleteMany();

  // 0. Akun Login Default (User Biasa & Admin)
  await prisma.user.createMany({
    data: [
      {
        nama: 'Bendahara Admin',
        email: 'admin@duitorganisasi.id',
        passwordHash: hashPassword('admin123'),
        role: 'ADMIN',
      },
      {
        nama: 'Pengurus Divisi',
        email: 'user@duitorganisasi.id',
        passwordHash: hashPassword('user123'),
        role: 'USER',
      },
    ],
  });

  // 1. Master Divisi
  const [acara, perlengkapan, humas, riset] = await Promise.all([
    prisma.divisi.create({ data: { nama: 'Acara', paguAnggaran: 15000000, sisaAnggaran: 15000000 } }),
    prisma.divisi.create({ data: { nama: 'Perlengkapan', paguAnggaran: 12000000, sisaAnggaran: 12000000 } }),
    prisma.divisi.create({ data: { nama: 'Humas & Publikasi', paguAnggaran: 8000000, sisaAnggaran: 8000000 } }),
    prisma.divisi.create({ data: { nama: 'Riset & Teknologi', paguAnggaran: 10000000, sisaAnggaran: 10000000 } }),
  ]);

  // 2. Master Kategori
  const [konsumsi, sewaAlat, percetakan, atk, software] = await Promise.all([
    prisma.kategori.create({ data: { nama: 'Konsumsi' } }),
    prisma.kategori.create({ data: { nama: 'Sewa Alat' } }),
    prisma.kategori.create({ data: { nama: 'Percetakan & Dekorasi' } }),
    prisma.kategori.create({ data: { nama: 'ATK & Operasional' } }),
    prisma.kategori.create({ data: { nama: 'Lisensi & Cloud' } }),
  ]);

  // 3. Master Tag (M:N)
  const [tagPrioritas, tagEvent, tagRutin, tagProker, tagDarurat] = await Promise.all([
    prisma.tag.create({ data: { nama: 'Prioritas' } }),
    prisma.tag.create({ data: { nama: 'Event Besar' } }),
    prisma.tag.create({ data: { nama: 'Operasional Rutin' } }),
    prisma.tag.create({ data: { nama: 'Proker Wajib' } }),
    prisma.tag.create({ data: { nama: 'Mendesak' } }),
  ]);

  // 4. 15 Data Pengajuan (agar pagination 3 halaman dengan limit=5 langsung terlihat)
  const samples = [
    {
      kode: 'PR-2026-0001',
      judul: 'Perlengkapan Seminar Nasional IT',
      divisi: acara,
      status: 'DISETUJUI',
      tags: [tagEvent, tagPrioritas],
      items: [
        { kategori: sewaAlat, namaBarang: 'Sewa Sound System', jumlah: 1, hargaSatuan: 2000000 },
        { kategori: konsumsi, namaBarang: 'Snack Peserta', jumlah: 100, hargaSatuan: 15000 },
      ],
    },
    {
      kode: 'PR-2026-0002',
      judul: 'Cetak Banner & Lanyard Panitia',
      divisi: humas,
      status: 'SELESAI',
      tags: [tagEvent, tagProker],
      items: [
        { kategori: percetakan, namaBarang: 'Spanduk 4x2m', jumlah: 2, hargaSatuan: 250000 },
        { kategori: percetakan, namaBarang: 'Lanyard + ID Card', jumlah: 40, hargaSatuan: 20000 },
      ],
    },
    {
      kode: 'PR-2026-0003',
      judul: 'Pengadaan Kabel & Terminal Listrik',
      divisi: perlengkapan,
      status: 'DIAJUKAN',
      tags: [tagRutin],
      items: [
        { kategori: atk, namaBarang: 'Kabel Roll 15m', jumlah: 4, hargaSatuan: 175000 },
        { kategori: atk, namaBarang: 'Stop Kontak 5 Lubang', jumlah: 6, hargaSatuan: 75000 },
      ],
    },
    {
      kode: 'PR-2026-0004',
      judul: 'Langganan Domain & VPS Organisasi',
      divisi: riset,
      status: 'SELESAI',
      tags: [tagRutin, tagPrioritas],
      items: [
        { kategori: software, namaBarang: 'Domain .org 1 Tahun', jumlah: 1, hargaSatuan: 250000 },
        { kategori: software, namaBarang: 'VPS Cloud 6 Bulan', jumlah: 1, hargaSatuan: 1200000 },
      ],
    },
    {
      kode: 'PR-2026-0005',
      judul: 'Konsumsi Rapat Kerja Bulanan',
      divisi: acara,
      status: 'DIAJUKAN',
      tags: [tagRutin],
      items: [
        { kategori: konsumsi, namaBarang: 'Nasi Kotak Rapat', jumlah: 35, hargaSatuan: 25000 },
        { kategori: konsumsi, namaBarang: 'Air Mineral Gelas (Dus)', jumlah: 3, hargaSatuan: 35000 },
      ],
    },
    {
      kode: 'PR-2026-0006',
      judul: 'Sewa Kamera & Lighting Dokumentasi',
      divisi: humas,
      status: 'DISETUJUI',
      tags: [tagEvent],
      items: [
        { kategori: sewaAlat, namaBarang: 'Kamera Mirrorless (Hari)', jumlah: 2, hargaSatuan: 450000 },
        { kategori: sewaAlat, namaBarang: 'LED Video Light', jumlah: 2, hargaSatuan: 200000 },
      ],
    },
    {
      kode: 'PR-2026-0007',
      judul: 'Pembelian Proyektor Baru Sekretariat',
      divisi: perlengkapan,
      status: 'DITOLAK',
      alasanPenolakan: 'Belum masuk prioritas semester ini, gunakan pinjaman lab terlebih dahulu.',
      tags: [tagProker],
      items: [
        { kategori: sewaAlat, namaBarang: 'Proyektor Full HD', jumlah: 1, hargaSatuan: 6500000 },
      ],
    },
    {
      kode: 'PR-2026-0008',
      judul: 'Workshop Pemrograman Web Internal',
      divisi: riset,
      status: 'DISETUJUI',
      tags: [tagProker, tagPrioritas],
      items: [
        { kategori: konsumsi, namaBarang: 'Konsumsi Pemateri & Peserta', jumlah: 50, hargaSatuan: 20000 },
        { kategori: percetakan, namaBarang: 'Sertifikat Cetak', jumlah: 50, hargaSatuan: 10000 },
      ],
    },
    {
      kode: 'PR-2026-0009',
      judul: 'ATK Sekretariat Semester Genap',
      divisi: perlengkapan,
      status: 'SELESAI',
      tags: [tagRutin],
      items: [
        { kategori: atk, namaBarang: 'Kertas A4 (Rim)', jumlah: 5, hargaSatuan: 55000 },
        { kategori: atk, namaBarang: 'Tinta Printer Set', jumlah: 2, hargaSatuan: 320000 },
      ],
    },
    {
      kode: 'PR-2026-0010',
      judul: 'Dekorasi Panggung Malam Keakraban',
      divisi: acara,
      status: 'DIBATALKAN',
      tags: [tagEvent],
      items: [
        { kategori: percetakan, namaBarang: 'Backdrop Photobooth', jumlah: 1, hargaSatuan: 1200000 },
      ],
    },
    {
      kode: 'PR-2026-0011',
      judul: 'Sewa HT Koordinasi Lapangan',
      divisi: perlengkapan,
      status: 'DIAJUKAN',
      tags: [tagEvent, tagDarurat],
      items: [
        { kategori: sewaAlat, namaBarang: 'Handy Talky (Unit/Hari)', jumlah: 15, hargaSatuan: 40000 },
      ],
    },
    {
      kode: 'PR-2026-0012',
      judul: 'Souvenir Kunjungan Industri',
      divisi: humas,
      status: 'DIAJUKAN',
      tags: [tagProker],
      items: [
        { kategori: percetakan, namaBarang: 'Plakat Akrilik', jumlah: 3, hargaSatuan: 250000 },
        { kategori: percetakan, namaBarang: 'Totebag Sablon', jumlah: 30, hargaSatuan: 35000 },
      ],
    },
    {
      kode: 'PR-2026-0013',
      judul: 'Komponen IoT Prototype Lomba',
      divisi: riset,
      status: 'DIAJUKAN',
      tags: [tagPrioritas, tagProker],
      items: [
        { kategori: atk, namaBarang: 'ESP32 DevKit', jumlah: 5, hargaSatuan: 95000 },
        { kategori: atk, namaBarang: 'Sensor Kit Lengkap', jumlah: 2, hargaSatuan: 450000 },
      ],
    },
    {
      kode: 'PR-2026-0014',
      judul: 'Konsumsi Technical Meeting Lomba',
      divisi: acara,
      status: 'DISETUJUI',
      tags: [tagEvent],
      items: [
        { kategori: konsumsi, namaBarang: 'Snack Box', jumlah: 60, hargaSatuan: 15000 },
      ],
    },
    {
      kode: 'PR-2026-0015',
      judul: 'Iklan Media Sosial Open Recruitment',
      divisi: humas,
      status: 'DITOLAK',
      alasanPenolakan: 'Gunakan promosi organik media partner kampus terlebih dahulu.',
      tags: [tagRutin],
      items: [
        { kategori: software, namaBarang: 'Instagram Ads Boost', jumlah: 1, hargaSatuan: 750000 },
      ],
    },
  ];

  const terpakaiPerDivisi = new Map();

  for (const s of samples) {
    const itemsData = s.items.map((item) => ({
      kategoriId: item.kategori.id,
      namaBarang: item.namaBarang,
      jumlah: item.jumlah,
      hargaSatuan: item.hargaSatuan,
      subtotal: item.jumlah * item.hargaSatuan,
    }));

    const totalNominal = itemsData.reduce((acc, item) => acc + item.subtotal, 0);

    // Pengajuan yang DISETUJUI atau SELESAI mengurangi sisaAnggaran divisi
    if (s.status === 'DISETUJUI' || s.status === 'SELESAI') {
      const prev = terpakaiPerDivisi.get(s.divisi.id) || 0;
      terpakaiPerDivisi.set(s.divisi.id, prev + totalNominal);
    }

    await prisma.pengajuan.create({
      data: {
        kode: s.kode,
        judul: s.judul,
        deskripsi: `Pengajuan operasional untuk ${s.judul.toLowerCase()}.`,
        divisiId: s.divisi.id,
        status: s.status,
        totalNominal,
        alasanPenolakan: s.alasanPenolakan || null,
        items: { create: itemsData },
        tags: { create: s.tags.map((t) => ({ tagId: t.id })) },
        logs: {
          create: [
            {
              aksi: 'CREATE',
              statusLama: null,
              statusBaru: 'DIAJUKAN',
              catatan: 'Pengajuan dibuat melalui seed awal.',
            },
            ...(s.status !== 'DIAJUKAN'
              ? [
                  {
                    aksi:
                      s.status === 'DISETUJUI'
                        ? 'APPROVE'
                        : s.status === 'DITOLAK'
                        ? 'REJECT'
                        : s.status === 'SELESAI'
                        ? 'COMPLETE'
                        : 'CANCEL',
                    statusLama: s.status === 'SELESAI' || s.status === 'DIBATALKAN' ? 'DISETUJUI' : 'DIAJUKAN',
                    statusBaru: s.status,
                    catatan: s.alasanPenolakan || `Status diperbarui menjadi ${s.status}.`,
                  },
                ]
              : []),
          ],
        },
      },
    });
  }

  // Sinkronkan sisaAnggaran masing-masing divisi
  for (const [divisiId, terpakai] of terpakaiPerDivisi.entries()) {
    const div = await prisma.divisi.findUnique({ where: { id: divisiId } });
    await prisma.divisi.update({
      where: { id: divisiId },
      data: { sisaAnggaran: Number(div.paguAnggaran) - terpakai },
    });
  }

  console.log('Seeding selesai! 4 divisi, 5 kategori, 5 tag, dan 15 pengajuan berhasil dibuat.');
}

main()
  .catch((e) => {
    console.error('Seed gagal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
