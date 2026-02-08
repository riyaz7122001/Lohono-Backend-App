/**
 * ═══════════════════════════════════════════════════════════
 * Favorite Controller - Route Handlers
 * ═══════════════════════════════════════════════════════════
 * 
 * POST   /v1/favorites/:villa_id  → Toggle favorite
 * GET    /v1/favorites             → List favorited villas (full details)
 * GET    /v1/favorites/ids         → List favorited villa IDs only
 */

import { Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { AuthRequest } from '../middlewares/auth.middleware';
import * as favoriteService from '../services/favorite.service';

/**
 * POST /v1/favorites/:villa_id
 * Toggle favorite on/off for a villa
 */
export const toggleFavorite = catchAsync(
  async (req: AuthRequest, res: Response) => {
    const villaId = parseInt(req.params.villa_id as string, 10);

    if (isNaN(villaId)) {
      return res.status(400).json({
        error: 'invalid_request',
        message: 'villa_id must be a valid integer',
      });
    }

    const result = await favoriteService.toggleFavorite(req.user!.id, villaId);

    res.status(200).json({
      message: result.favorited ? 'Villa added to favorites' : 'Villa removed from favorites',
      data: result,
    });
  }
);

/**
 * GET /v1/favorites
 * Get all favorited villas with full details
 */
export const getFavorites = catchAsync(
  async (req: AuthRequest, res: Response) => {
    const villas = await favoriteService.getFavoriteVillas(req.user!.id);

    res.status(200).json({
      meta: { total: villas.length },
      data: villas,
    });
  }
);

/**
 * GET /v1/favorites/ids
 * Get just the villa IDs that user has favorited (lightweight for UI)
 */
export const getFavoriteIds = catchAsync(
  async (req: AuthRequest, res: Response) => {
    const ids = await favoriteService.getFavoriteIds(req.user!.id);

    res.status(200).json({
      data: ids,
    });
  }
);