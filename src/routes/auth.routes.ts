/**
 * ═══════════════════════════════════════════════════════════
 * Auth Routes
 * ═══════════════════════════════════════════════════════════
 * POST /v1/auth/register  → Register a new user
 * POST /v1/auth/login     → Login with email/password
 * GET  /v1/auth/profile   → Get current user (protected)
 */

import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes (requires JWT)
router.get('/profile', authenticate, authController.getProfile);
router.post('/logout', authenticate, authController.logout);

export default router;
