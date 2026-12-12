/**
 * Route untuk proses bisnis utama Pengajuan Anggaran.
 * Memisahkan endpoint CRUD standar dan endpoint aksi transisi status (transaksional).
 */
import { Router } from 'express';
import * as ctrl from '../controllers/pengajuan.controller.js';

const router = Router();

// CRUD dasar + daftar dengan search, filter, sort, pagination
router.get('/', ctrl.listPengajuan);
router.get('/:id', ctrl.getPengajuanDetail);
router.post('/', ctrl.createPengajuan);
router.put('/:id', ctrl.updatePengajuan);
router.delete('/:id', ctrl.deletePengajuan);

// Aksi perpindahan status (menggunakan prisma.$transaction di service)
router.post('/:id/approve', ctrl.approvePengajuan);   // DIAJUKAN -> DISETUJUI (potong saldo)
router.post('/:id/reject', ctrl.rejectPengajuan);     // DIAJUKAN -> DITOLAK (wajib alasan)
router.post('/:id/complete', ctrl.completePengajuan); // DISETUJUI -> SELESAI
router.post('/:id/cancel', ctrl.cancelPengajuan);     // DISETUJUI -> DIBATALKAN (refund saldo)

export default router;
