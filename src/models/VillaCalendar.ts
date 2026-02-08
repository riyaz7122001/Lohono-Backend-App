/**
 * ═══════════════════════════════════════════════════════════
 * VillaCalendar Model
 * ═══════════════════════════════════════════════════════════
 * Per-day availability and pricing for each villa.
 * 
 * PDF Section 1.2 - Data Model:
 *   Table: villa_calendar
 *   Columns: id (PK), villa_id (FK -> villas.id), date,
 *            is_available, rate, created_at, updated_at
 * 
 * Constraints/Indexes (PDF Sec 1.2 recommended):
 *   - Unique constraint on (villa_id, date)
 *   - Index on villa_calendar(villa_id, date) for range lookups
 */

import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// ─── Interface ────────────────────────────────────────────
export interface IVillaCalendar {
  id: number;
  villa_id: number;
  date: string;           // 'YYYY-MM-DD' format
  is_available: boolean;
  rate: number;           // Nightly rate in INR (30,000 - 50,000)
  created_at?: Date;
  updated_at?: Date;
}

interface IVillaCalendarCreation extends Optional<IVillaCalendar, 'id' | 'created_at' | 'updated_at'> {}

// ─── Model Class ──────────────────────────────────────────
class VillaCalendar extends Model<IVillaCalendar, IVillaCalendarCreation> implements IVillaCalendar {
  public id!: number;
  public villa_id!: number;
  public date!: string;
  public is_available!: boolean;
  public rate!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

// ─── Model Definition ─────────────────────────────────────
VillaCalendar.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    villa_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'villas',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
      comment: 'FK -> villas.id',
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: 'Calendar date in YYYY-MM-DD format',
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: 'Whether the villa is available on this date',
    },
    rate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'Nightly rate in INR (PDF: random 30,000 - 50,000)',
    },
  },
  {
    sequelize,
    tableName: 'villa_calendar',
    modelName: 'VillaCalendar',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        // PDF Sec 1.2: Unique constraint on (villa_id, date)
        name: 'idx_villa_calendar_villa_date_unique',
        unique: true,
        fields: ['villa_id', 'date'],
      },
      {
        // PDF Sec 1.2: Index on villa_calendar(villa_id, date) for range lookups
        name: 'idx_villa_calendar_range_lookup',
        fields: ['villa_id', 'date', 'is_available'],
      },
    ],
  }
);

export default VillaCalendar;
