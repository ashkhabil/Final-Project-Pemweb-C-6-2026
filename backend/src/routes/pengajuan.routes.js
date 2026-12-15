/**
 * Route untuk proses bisnis utama Pengajuan Anggaran.
 * Memisahkan endpoint CRUD standar (bisa diakses USER & ADMIN yang sudah login)
 * dan endpoint aksi verifikasi status (hanya untuk ADMIN / Bendahara).
 */
import { Router } from 'express';
import * as ctrl from '../controllers/pengajuan.controller.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Baca daftar & detail pengajuan
router.get('/', ctrl.listPengajuan);
router.get('/:id', ctrl.getPengajuanDetail);

// Buat, ubah, dan hapus pengajuan (wajib login — USER maupun ADMIN)
router.post('/', requireAuth, ctrl.createPengajuan);
router.put('/:id', requireAuth, ctrl.updatePengajuan);
router.delete('/:id', requireAuth, ctrl.deletePengajuan);

// Aksi perpindahan status transaksional (KHUSUS ADMIN / Bendahara)
router.post('/:id/approve', requireAuth, requireAdmin, ctrl.approvePengajuan);
router.post('/:id/reject', requireAuth, requireAdmin, ctrl.rejectPengajuan);
router.post('/:id/complete', requireAuth, requireAdmin, ctrl.completePengajuan);
router.post('/:id/cancel', requireAuth, requireAdmin, ctrl.cancelPengajuan);

export default router;
