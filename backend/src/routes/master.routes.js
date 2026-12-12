/**
 * Route untuk Master Data (Divisi, Kategori, dan Tag).
 * Selain untuk halaman CRUD Master Data, endpoint GET-nya dipakai sebagai
 * sumber opsi dropdown dan filter di frontend React.
 */
import { Router } from 'express';
import * as master from '../controllers/master.controller.js';

const router = Router();

// Master Divisi (memiliki paguAnggaran dan sisaAnggaran)
router.get('/divisi', master.listDivisi);
router.post('/divisi', master.createDivisi);
router.put('/divisi/:id', master.updateDivisi);
router.delete('/divisi/:id', master.deleteDivisi);

// Master Kategori Barang (dipilih pada tiap item pengajuan)
router.get('/kategori', master.listKategori);
router.post('/kategori', master.createKategori);
router.put('/kategori/:id', master.updateKategori);
router.delete('/kategori/:id', master.deleteKategori);

// Master Tag (relasi Many-to-Many dengan Pengajuan via PengajuanTag)
router.get('/tags', master.listTags);
router.post('/tags', master.createTag);
router.delete('/tags/:id', master.deleteTag);

export default router;
