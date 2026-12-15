/**
 * Controller Autentikasi (Login & cek profil sesi aktif).
 */
import prisma from '../lib/prisma.js';
import { createAuthToken, verifyPassword } from '../lib/auth.js';
import { AppError } from '../middlewares/errorHandler.js';

// POST /api/auth/login — memverifikasi email & password lalu mengembalikan token + data user
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email?.trim() || !password) {
      throw new AppError(400, 'Email dan password wajib diisi.');
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new AppError(401, 'Email atau password salah.');
    }

    const token = createAuthToken(user);
    res.json({
      success: true,
      message: `Selamat datang, ${user.nama}!`,
      data: {
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me — mengembalikan data user dari token yang sedang aktif
export async function getMe(req, res) {
  res.json({
    success: true,
    data: {
      id: req.user.id,
      nama: req.user.nama,
      email: req.user.email,
      role: req.user.role,
    },
  });
}
