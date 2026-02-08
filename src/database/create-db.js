/**
 * ═══════════════════════════════════════════════════════════
 * Database Creation Script
 * ═══════════════════════════════════════════════════════════
 * Creates the PostgreSQL database if it doesn't exist.
 * 
 * Usage: npm run db:create
 * 
 * Connects to the default 'postgres' database first,
 * then creates the target database from .env config.
 */

const { Client } = require('pg');
require('dotenv').config();

const DB_NAME = process.env.DB_NAME || 'lohono_villas';
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || 'postgres';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 5432;

async function createDatabase() {
  // Connect to default 'postgres' database first
  const client = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: 'postgres', // Connect to default DB to create our target DB
  });

  try {
    await client.connect();
    console.log('✅ Connected to PostgreSQL');

    // Check if database already exists
    const result = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [DB_NAME]
    );

    if (result.rowCount > 0) {
      console.log(`⚠️  Database "${DB_NAME}" already exists. Skipping creation.`);
    } else {
      await client.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`✅ Database "${DB_NAME}" created successfully`);
    }
  } catch (error) {
    console.error('❌ Error creating database:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// ─── Also support dropping the database ───────────────────
async function dropDatabase() {
  const client = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();

    // Terminate active connections to the database before dropping
    await client.query(`
      SELECT pg_terminate_backend(pg_stat_activity.pid)
      FROM pg_stat_activity
      WHERE pg_stat_activity.datname = $1
        AND pid <> pg_backend_pid()
    `, [DB_NAME]);

    await client.query(`DROP DATABASE IF EXISTS "${DB_NAME}"`);
    console.log(`✅ Database "${DB_NAME}" dropped successfully`);
  } catch (error) {
    console.error('❌ Error dropping database:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run based on command line argument
const command = process.argv[2];

if (command === 'drop') {
  dropDatabase();
} else {
  createDatabase();
}
