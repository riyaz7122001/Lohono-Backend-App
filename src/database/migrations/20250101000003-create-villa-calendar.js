'use strict';

/**
 * Migration: Create villa_calendar table
 * 
 * PDF Section 1.2 - Data Model:
 *   Columns: id (PK), villa_id (FK -> villas.id), date,
 *            is_available, rate, created_at, updated_at
 * 
 * Recommended constraints/indexes:
 *   - Unique constraint on (villa_id, date) — one row per villa per day
 *   - Index on villa_calendar(villa_id, date) for range lookups
 */
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('villa_calendar', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      villa_id: {
        type: Sequelize.INTEGER,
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
        type: Sequelize.DATEONLY,
        allowNull: false,
        comment: 'Calendar date (YYYY-MM-DD)',
      },
      is_available: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'Availability for this night',
      },
      rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment: 'Nightly rate in INR (30,000 - 50,000)',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // PDF Sec 1.2: Unique constraint on (villa_id, date)
    await queryInterface.addIndex('villa_calendar', ['villa_id', 'date'], {
      name: 'idx_villa_calendar_villa_date_unique',
      unique: true,
    });

    // PDF Sec 1.2: Index for range lookups (availability queries)
    await queryInterface.addIndex('villa_calendar', ['villa_id', 'date', 'is_available'], {
      name: 'idx_villa_calendar_range_lookup',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('villa_calendar');
  },
};
