/**
 * ═══════════════════════════════════════════════════════════
 * Favorite Routes
 * ═══════════════════════════════════════════════════════════
 * All routes require authentication.
 * 
 * POST   /v1/favorites/:villa_id  → Toggle favorite
 * GET    /v1/favorites             → List favorited villas
 * GET    /v1/favorites/ids         → List favorited villa IDs
 */

import { Router } from 'express';
import * as favoriteController from '../controllers/favorite.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All favorite routes require authentication
router.use(authenticate);

router.get('/ids', favoriteController.getFavoriteIds);
router.get('/', favoriteController.getFavorites);
router.post('/:villa_id', favoriteController.toggleFavorite);

export default router;