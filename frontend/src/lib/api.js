/**
 * Helper komunikasi HTTP (Fetch API) ke backend Express dan formatter angka Rupiah.
 * Otomatis menyisipkan header `Authorization: Bearer <token>` jika user sudah login.
 */
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const AUTH_TOKEN_KEY = 'duitorganisasi_token';
export const AUTH_USER_KEY = 'duitorganisasi_user';

/**
 * Mengirim request ke endpoint backend, otomatis mem-parsing JSON,
 * menyertakan Bearer token bila tersedia, dan melempar Error dari API jika !ok.
 */
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(payload.message || `Permintaan gagal (HTTP ${res.status})`);
    err.status = res.status;
    err.errors = payload.errors || [];
    throw err;
  }

  return payload;
}

/**
 * Memformat angka menjadi format mata uang Rupiah Indonesia (contoh: Rp 1.500.000).
 */
export function formatRupiah(nominal) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(nominal || 0));
}
