/**
 * ═══════════════════════════════════════════════════════════
 * Express App Setup
 * ═══════════════════════════════════════════════════════════
 * Configures Express with middleware, routes, and error handling.
 */

import express from 'express';
import cors from 'cors';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler';
import { ApiError } from './utils/ApiError';

const app = express();

// ─── Global Middleware ─────────────────────────────────────
app.use(cors());                     // Enable CORS for all origins
app.use(express.json());             // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── API Routes (versioned under /v1) ─────────────────────
app.use('/v1', routes);

// ─── 404 Handler ──────────────────────────────────────────
app.use((_req, _res, next) => {
  next(ApiError.notFound('Route not found'));
});

// ─── Global Error Handler ─────────────────────────────────
app.use(errorHandler);

export default app;
