/**
 * ═══════════════════════════════════════════════════════════
 * Lohono Villa API - Entry Point
 * ═══════════════════════════════════════════════════════════
 * 
 * Starts the Express server and connects to PostgreSQL.
 * 
 * Architecture:
 *   src/
 *   ├── index.ts              ← You are here (entry point)
 *   ├── app.ts                ← Express app setup
 *   ├── config/               ← Environment & DB configuration
 *   ├── controllers/          ← Route handlers (thin layer)
 *   ├── services/             ← Business logic (thick layer)
 *   ├── models/               ← Sequelize models & associations
 *   ├── middlewares/           ← Auth, error handling
 *   ├── routes/               ← Route definitions
 *   ├── utils/                ← Helpers (ApiError, catchAsync, etc.)
 *   └── database/
 *       ├── migrations/       ← Schema migrations (run via sequelize-cli)
 *       └── seeders/          ← Data seeders (50 villas + 2025 calendar)
 */

import app from './app';
import { config } from './config';
import { sequelize } from './models';

const startServer = async (): Promise<void> => {
  try {
    // ─── Test Database Connection ───────────────────────
    await sequelize.authenticate();
    console.log('Database connected successfully');

    // ─── Start Server ───────────────────────────────────
    app.listen(config.port, () => {
      console.log(`
  ╔═══════════════════════════════════════════════════╗
  ║                                                   ║
  ║   🏡 Lohono Villa API                             ║
  ║                                                   ║
  ║   Server:  http://localhost:${config.port}              ║
  ║   Env:     ${config.nodeEnv}                        ║
  ║                                                   ║
  ╚═══════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};

startServer();
