/**
 * Route untuk Dashboard Monitoring.
 * Menyediakan data agregasi menyeluruh lintas halaman (tidak terpengaruh pagination).
 */
import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboard.controller.js';

const router = Router();

// Ambil ringkasan jumlah per status, serapan anggaran per divisi, dan log terbaru
router.get('/summary', getDashboardSummary);

export default router;
