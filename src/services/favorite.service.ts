/**
 * ═══════════════════════════════════════════════════════════
 * Favorite Service - Business Logic
 * ═══════════════════════════════════════════════════════════
 * 
 * Endpoints:
 *   POST   /v1/favorites/:villa_id  → Toggle favorite (add/remove)
 *   GET    /v1/favorites             → List user's favorited villas
 *   GET    /v1/favorites/ids         → Get just villa IDs (for heart state)
 */

import { QueryTypes } from 'sequelize';
import { sequelize, Favorite, Villa } from '../models';
import { ApiError } from '../utils/ApiError';

/**
 * Toggle a favorite — if it exists remove it, if not add it.
 * Returns { favorited: true/false }
 */
export const toggleFavorite = async (userId: number, villaId: number) => {
  // Check villa exists
  const villa = await Villa.findByPk(villaId);
  if (!villa) {
    throw ApiError.notFound('villa_id not found');
  }

  // Check if already favorited
  const existing = await Favorite.findOne({
    where: { user_id: userId, villa_id: villaId },
  });

  if (existing) {
    // Remove favorite
    await existing.destroy();
    return { villa_id: villaId, favorited: false };
  } else {
    // Add favorite
    await Favorite.create({ user_id: userId, villa_id: villaId });
    return { villa_id: villaId, favorited: true };
  }
};

/**
 * Get all favorited villa IDs for a user (lightweight — for heart icon state)
 */
export const getFavoriteIds = async (userId: number): Promise<number[]> => {
  const favorites = await Favorite.findAll({
    where: { user_id: userId },
    attributes: ['villa_id'],
    order: [['created_at', 'DESC']],
  });

  return favorites.map((f) => f.villa_id);
};

/**
 * Get all favorited villas with full details for a user
 */
export const getFavoriteVillas = async (userId: number) => {
  const query = `
    SELECT 
      v.id, v.name, v.location, v.micro_location,
      v.rating, v.review_count, v.max_guests, v.bedrooms,
      v.bathrooms, v.pools, v.tags, v.images,
      f.created_at AS favorited_at
    FROM favorites f
    INNER JOIN villas v ON v.id = f.villa_id
    WHERE f.user_id = :userId
    ORDER BY f.created_at DESC
  `;

  const results: any[] = await sequelize.query(query, {
    replacements: { userId },
    type: QueryTypes.SELECT,
  });

  return results.map((row) => ({
    id: row.id,
    name: row.name,
    location: row.location,
    micro_location: row.micro_location,
    rating: parseFloat(row.rating),
    review_count: row.review_count,
    max_guests: row.max_guests,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    pools: row.pools,
    tags: typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags,
    images: typeof row.images === 'string' ? JSON.parse(row.images) : row.images,
    favorited_at: row.favorited_at,
  }));
};