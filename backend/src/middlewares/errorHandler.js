/**
 * Class custom error agar service/controller bisa melempar error dengan HTTP status code spesifik
 * (misal 400 Bad Request, 404 Not Found, 409 Conflict, 422 Unprocessable Entity).
 */
export class AppError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/**
 * Middleware penanganan error terpusat.
 * Menerjemahkan kode error Prisma (P2002, P2025, P2003) dan AppError menjadi
 * response JSON yang konsisten dan mudah ditampilkan di frontend.
 */
export function errorHandler(err, req, res, _next) {
  // P2002: Pelanggaran unique constraint (contoh: nama divisi/kategori sudah ada)
  if (err.code === 'P2002') {
    return res.status(409).json({
      success: false,
      message: 'Data dengan nilai unik tersebut sudah ada.',
      errors: err.meta?.target || [],
    });
  }

  // P2025: Record yang diminta untuk update/delete tidak ditemukan
  if (err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Data tidak ditemukan.',
    });
  }

  // P2003: Pelanggaran foreign key (contoh: menghapus divisi yang masih punya pengajuan)
  if (err.code === 'P2003') {
    return res.status(400).json({
      success: false,
      message: 'Data tidak dapat dihapus atau diproses karena masih terkait dengan data lain.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan pada server.';

  if (statusCode >= 500) {
    console.error('[SERVER ERROR]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors?.length ? { errors: err.errors } : {}),
  });
}
