/**
 * Entry point utama server backend Express.
 * Mengatur middleware (CORS, JSON parser), mendaftarkan semua route API,
 * serta menangani endpoint 404 dan error global.
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import masterRoutes from './routes/master.routes.js';
import pengajuanRoutes from './routes/pengajuan.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Mengizinkan request dari frontend React (berbeda origin/port)
app.use(cors());
// Mem-parsing body request berformat JSON ke req.body
app.use(express.json());

// Endpoint pengecekan cepat untuk memastikan server hidup
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API Sistem Pengajuan Anggaran berjalan normal.' });
});

// Daftarkan semua kelompok route API
app.use('/api/auth', authRoutes);
app.use('/api', masterRoutes);
app.use('/api/pengajuan', pengajuanRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Fallback jika route tidak ditemukan
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
});

// Middleware error global (menangkap semua next(err) dari controller/service)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server backend berjalan di http://localhost:${PORT}`);
});
