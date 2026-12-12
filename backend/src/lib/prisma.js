/**
 * Singleton PrismaClient.
 * Digunakan bersama oleh seluruh controller dan service agar koneksi ke PostgreSQL/Neon
 * tidak dibuat berulang kali pada setiap request.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
