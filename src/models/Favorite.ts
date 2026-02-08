/**
 * ═══════════════════════════════════════════════════════════
 * Favorite Model
 * ═══════════════════════════════════════════════════════════
 * Tracks which villas a user has favorited/wishlisted.
 * Table: favorites
 * Columns: id (PK), user_id (FK), villa_id (FK), created_at
 * Unique constraint: (user_id, villa_id) — one favorite per user per villa
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface IFavorite {
  id: number;
  user_id: number;
  villa_id: number;
  created_at?: Date;
}

interface IFavoriteCreation extends Optional<IFavorite, 'id' | 'created_at'> {}

class Favorite extends Model<IFavorite, IFavoriteCreation> implements IFavorite {
  public id!: number;
  public user_id!: number;
  public villa_id!: number;
  public readonly created_at!: Date;
}

Favorite.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    villa_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'villas', key: 'id' },
      onDelete: 'CASCADE',
    },
  },
  {
    sequelize,
    tableName: 'favorites',
    modelName: 'Favorite',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false, // no updated_at needed
    indexes: [
      {
        name: 'idx_favorites_user_villa_unique',
        unique: true,
        fields: ['user_id', 'villa_id'],
      },
      {
        name: 'idx_favorites_user_id',
        fields: ['user_id'],
      },
    ],
  }
);

export default Favorite;