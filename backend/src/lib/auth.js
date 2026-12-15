/**
 * Helper keamanan password (scrypt) dan token sesi (HMAC-SHA256) berbasis modul bawaan Node.js `crypto`.
 * Tidak membutuhkan library tambahan sehingga ringan dan mudah dipahami.
 */
import crypto from 'node:crypto';

const AUTH_SECRET = process.env.AUTH_SECRET || 'duitorganisasi-dev-secret-key-2026';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // Berlaku 24 jam

/**
 * Meng-hash password menggunakan scrypt + random salt agar tidak pernah tersimpan plain text di DB.
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Memverifikasi password input terhadap passwordHash tersimpan menggunakan timingSafeEqual.
 */
export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedKey = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedKey.length) return false;
  return crypto.timingSafeEqual(derived, storedKey);
}

/**
 * Membuat token sesi bertanda tangan HMAC-SHA256 (format mirip JWT: payloadBase64.signatureHex).
 */
export function createAuthToken(user) {
  const payload = {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

/**
 * Memverifikasi keaslian dan masa berlaku token. Mengembalikan payload user atau null jika tidak valid.
 */
export function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}
