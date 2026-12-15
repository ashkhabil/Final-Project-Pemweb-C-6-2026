/**
 * Route untuk Master Data (Divisi, Kategori, dan Tag).
 * Endpoint GET dipakai untuk dropdown di seluruh aplikasi; operasi ubah/hapus khusus ADMIN.
 */
import { Router } from 'express';
import * as master from '../controllers/master.controller.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Master Divisi
router.get('/divisi', master.listDivisi);
router.post('/divisi', requireAuth, requireAdmin, master.createDivisi);
router.put('/divisi/:id', requireAuth, requireAdmin, master.updateDivisi);
router.delete('/divisi/:id', requireAuth, requireAdmin, master.deleteDivisi);

// Master Kategori Barang
router.get('/kategori', master.listKategori);
router.post('/kategori', requireAuth, requireAdmin, master.createKategori);
router.put('/kategori/:id', requireAuth, requireAdmin, master.updateKategori);
router.delete('/kategori/:id', requireAuth, requireAdmin, master.deleteKategori);

// Master Tag (M:N)
router.get('/tags', master.listTags);
router.post('/tags', requireAuth, requireAdmin, master.createTag);
router.delete('/tags/:id', requireAuth, requireAdmin, master.deleteTag);

export default router;
