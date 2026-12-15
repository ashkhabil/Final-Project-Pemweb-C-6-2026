/**
 * Middleware autentikasi & otorisasi berbasis role (USER vs ADMIN).
 * Memeriksa header `Authorization: Bearer <token>` pada request yang dilindungi.
 */
import { verifyAuthToken } from '../lib/auth.js';
import { AppError } from './errorHandler.js';

/**
 * Memastikan pengguna sudah login (token valid).
 * Menyimpan data user ke `req.user` untuk dipakai controller berikutnya.
 */
export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = verifyAuthToken(token);

  if (!payload) {
    return next(new AppError(401, 'Sesi tidak valid atau sudah berakhir. Silakan login kembali.'));
  }

  req.user = payload;
  return next();
}

/**
 * Memastikan pengguna yang login memiliki role ADMIN (Bendahara / Pengurus Inti).
 * Harus dipasang setelah `requireAuth`.
 */
export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(
      new AppError(403, 'Akses ditolak. Hanya Admin (Bendahara) yang dapat melakukan tindakan ini.')
    );
  }
  return next();
}
