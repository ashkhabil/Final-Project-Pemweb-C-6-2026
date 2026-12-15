/**
 * Route Autentikasi (/api/auth/login & /api/auth/me).
 */
import { Router } from 'express';
import { login, getMe } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', login);
router.get('/me', requireAuth, getMe);

export default router;
