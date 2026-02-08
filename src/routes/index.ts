/**
 * ═══════════════════════════════════════════════════════════
 * Routes Index - Central Route Registry
 * ═══════════════════════════════════════════════════════════
 * All API routes are registered here under /v1 prefix.
 */

import { Router } from 'express';
import authRoutes from './auth.routes';
import villaRoutes from './villa.routes';
import favoriteRoutes from './favorite.routes';

const router = Router();

// ─── API Routes ───────────────────────────────────────────
router.use('/auth', authRoutes);
router.use('/villas', villaRoutes);
router.use('/favorites', favoriteRoutes);

export default router;
