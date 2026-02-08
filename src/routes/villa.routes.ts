/**
 * ═══════════════════════════════════════════════════════════
 * Villa Routes
 * ═══════════════════════════════════════════════════════════
 * 
 * PDF Section 1.3: GET /v1/villas/availability
 *   → List villas with availability + avg price per night
 * 
 * PDF Section 1.4: GET /v1/villas/:villa_id/quote
 *   → Itemized quote with GST for a specific villa
 * 
 * Both routes are protected with JWT authentication.
 */

import { Router } from 'express';
import * as villaController from '../controllers/villa.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// ─── API #1: List available villas ────────────────────────
// GET /v1/villas/availability?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD&sort=avg_price_per_night&order=asc&page=1&limit=10
router.get('/availability', authenticate, villaController.getAvailability);

// ─── API #2: Get quote for a specific villa ───────────────
// GET /v1/villas/:villa_id/quote?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD
router.get('/:villa_id/quote', authenticate, villaController.getQuote);

export default router;
