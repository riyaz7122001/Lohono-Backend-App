'use strict';

/**
 * Migration: Create villas table
 * 
 * PDF Section 1.2 - Data Model:
 *   Columns: id (PK), name, location, created_at, updated_at
 *   + Additional UI columns: micro_location, rating, review_count, etc.
 * 
 * Index: villas(location) for location filtering
 */
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('villas', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING(200),
        allowNull: false,
        comment: 'Readable villa name, e.g., "Villa Alenteho"',
      },
      location: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: 'City/region: Goa, Lonavala, Alibaug, Coorg',
      },
      micro_location: {
        type: Sequelize.STRING(200),
        allowNull: true,
        defaultValue: '',
        comment: 'Specific area within location',
      },
      rating: {
        type: Sequelize.DECIMAL(2, 1),
        allowNull: false,
        defaultValue: 0.0,
      },
      review_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      max_guests: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 2,
      },
      bedrooms: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      bathrooms: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      pools: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      tags: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
        comment: 'Array of tags like Pet-friendly, Event-friendly',
      },
      images: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
        comment: 'Array of image URLs',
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

    // PDF Sec 1.2: Optional index on villas(location) for location filtering
    await queryInterface.addIndex('villas', ['location'], {
      name: 'idx_villas_location',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('villas');
  },
};
