/**
 * ═══════════════════════════════════════════════════════════
 * Villa Model
 * ═══════════════════════════════════════════════════════════
 * Represents a luxury villa property.
 * 
 * PDF Section 1.2 - Data Model:
 *   Table: villas
 *   Columns: id (PK), name, location, created_at, updated_at
 * 
 * Additional columns added for richer UI (micro_location, rating, etc.)
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// ─── Interface ────────────────────────────────────────────
export interface IVilla {
  id: number;
  name: string;
  location: string;            // Goa, Lonavala, Alibaug, Coorg
  micro_location: string;      // e.g., "Assagaon, Goa"
  rating: number;
  review_count: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  pools: number;
  tags: string[];              // ["Pet-friendly", "Event-friendly"]
  images: string[];            // Array of image URLs
  created_at?: Date;
  updated_at?: Date;
}

interface IVillaCreation extends Optional<IVilla, 'id' | 'micro_location' | 'rating' | 'review_count' | 'max_guests' | 'bedrooms' | 'bathrooms' | 'pools' | 'tags' | 'images' | 'created_at' | 'updated_at'> {}

// ─── Model Class ──────────────────────────────────────────
class Villa extends Model<IVilla, IVillaCreation> implements IVilla {
  public id!: number;
  public name!: string;
  public location!: string;
  public micro_location!: string;
  public rating!: number;
  public review_count!: number;
  public max_guests!: number;
  public bedrooms!: number;
  public bathrooms!: number;
  public pools!: number;
  public tags!: string[];
  public images!: string[];
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

// ─── Model Definition ─────────────────────────────────────
Villa.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
      comment: 'Readable villa name, e.g., "Villa Alenteho"',
    },
    location: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'City/region: Goa, Lonavala, Alibaug, Coorg',
    },
    micro_location: {
      type: DataTypes.STRING(200),
      allowNull: true,
      defaultValue: '',
      comment: 'Specific area, e.g., "Assagaon, Goa"',
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: false,
      defaultValue: 0.0,
    },
    review_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    max_guests: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2,
    },
    bedrooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    bathrooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    pools: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      comment: 'Array of tags: Pet-friendly, Event-friendly, etc.',
    },
    images: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
      comment: 'Array of image URLs for the villa gallery',
    },
  },
  {
    sequelize,
    tableName: 'villas',
    modelName: 'Villa',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        name: 'idx_villas_location',
        fields: ['location'],
      },
    ],
  }
);

export default Villa;
