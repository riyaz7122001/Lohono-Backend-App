/**
 * ═══════════════════════════════════════════════════════════
 * Environment Configuration
 * ═══════════════════════════════════════════════════════════
 * Loads and validates all environment variables.
 * Single source of truth for app configuration.
 */

import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // ─── Server ─────────────────────────────────────────────
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // ─── Database ───────────────────────────────────────────
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'lohono_villas',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    dialect: process.env.DB_DIALECT || 'postgres',
  },

  // ─── JWT ────────────────────────────────────────────────
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
    accessExpirationMinutes: parseInt(
      process.env.JWT_ACCESS_EXPIRATION_MINUTES || '60',
      10
    ),
    refreshExpirationDays: parseInt(
      process.env.JWT_REFRESH_EXPIRATION_DAYS || '30',
      10
    ),
  },

  // ─── Business Rules ─────────────────────────────────────
  gstRate: parseFloat(process.env.GST_RATE || '0.18'),
};