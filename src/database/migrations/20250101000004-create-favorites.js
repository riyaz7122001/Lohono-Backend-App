'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('favorites', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      villa_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'villas', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Unique constraint: one favorite per user per villa
    await queryInterface.addIndex('favorites', ['user_id', 'villa_id'], {
      name: 'idx_favorites_user_villa_unique',
      unique: true,
    });

    // Index for fast user lookup
    await queryInterface.addIndex('favorites', ['user_id'], {
      name: 'idx_favorites_user_id',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('favorites');
  },
};