-- CreateEnum
CREATE TYPE "StatusPengajuan" AS ENUM ('DIAJUKAN', 'DISETUJUI', 'DITOLAK', 'SELESAI', 'DIBATALKAN');

-- CreateTable
CREATE TABLE "Divisi" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "paguAnggaran" DECIMAL(15,2) NOT NULL,
    "sisaAnggaran" DECIMAL(15,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Divisi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kategori" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,

    CONSTRAINT "Kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pengajuan" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT,
    "divisiId" INTEGER NOT NULL,
    "status" "StatusPengajuan" NOT NULL DEFAULT 'DIAJUKAN',
    "totalNominal" DECIMAL(15,2) NOT NULL,
    "alasanPenolakan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pengajuan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItemPengajuan" (
    "id" SERIAL NOT NULL,
    "pengajuanId" INTEGER NOT NULL,
    "kategoriId" INTEGER NOT NULL,
    "namaBarang" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "hargaSatuan" DECIMAL(15,2) NOT NULL,
    "subtotal" DECIMAL(15,2) NOT NULL,

    CONSTRAINT "ItemPengajuan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PengajuanTag" (
    "pengajuanId" INTEGER NOT NULL,
    "tagId" INTEGER NOT NULL,

    CONSTRAINT "PengajuanTag_pkey" PRIMARY KEY ("pengajuanId","tagId")
);

-- CreateTable
CREATE TABLE "LogAktivitas" (
    "id" SERIAL NOT NULL,
    "pengajuanId" INTEGER NOT NULL,
    "aksi" TEXT NOT NULL,
    "statusLama" TEXT,
    "statusBaru" TEXT NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogAktivitas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Divisi_nama_key" ON "Divisi"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Kategori_nama_key" ON "Kategori"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_nama_key" ON "Tag"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "Pengajuan_kode_key" ON "Pengajuan"("kode");

-- AddForeignKey
ALTER TABLE "Pengajuan" ADD CONSTRAINT "Pengajuan_divisiId_fkey" FOREIGN KEY ("divisiId") REFERENCES "Divisi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemPengajuan" ADD CONSTRAINT "ItemPengajuan_pengajuanId_fkey" FOREIGN KEY ("pengajuanId") REFERENCES "Pengajuan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemPengajuan" ADD CONSTRAINT "ItemPengajuan_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES "Kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PengajuanTag" ADD CONSTRAINT "PengajuanTag_pengajuanId_fkey" FOREIGN KEY ("pengajuanId") REFERENCES "Pengajuan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PengajuanTag" ADD CONSTRAINT "PengajuanTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogAktivitas" ADD CONSTRAINT "LogAktivitas_pengajuanId_fkey" FOREIGN KEY ("pengajuanId") REFERENCES "Pengajuan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
