/**
 * ═══════════════════════════════════════════════════════════
 * Models Index - Associations & Exports
 * ═══════════════════════════════════════════════════════════
 * Central registry for all models. Sets up associations.
 */

import sequelize from '../config/database';
import User from './User';
import Villa from './Villa';
import VillaCalendar from './VillaCalendar';
import Favorite from './Favorite';

// ─── Associations ─────────────────────────────────────────

// Villa has many calendar entries (one per day for 2025)
Villa.hasMany(VillaCalendar, {
  foreignKey: 'villa_id',
  as: 'calendar',
});

// Each calendar entry belongs to one villa
VillaCalendar.belongsTo(Villa, {
  foreignKey: 'villa_id',
  as: 'villa',
});

// User has many favorites
User.hasMany(Favorite, {
  foreignKey: 'user_id',
  as: 'favorites',
});

Favorite.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// Villa has many favorites
Villa.hasMany(Favorite, {
  foreignKey: 'villa_id',
  as: 'favorites',
});

Favorite.belongsTo(Villa, {
  foreignKey: 'villa_id',
  as: 'villa',
});

// ─── Export ───────────────────────────────────────────────
export { sequelize, User, Villa, VillaCalendar, Favorite };