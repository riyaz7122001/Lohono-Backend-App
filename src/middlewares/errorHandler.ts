/**
 * ═══════════════════════════════════════════════════════════
 * Error Handler Middleware
 * ═══════════════════════════════════════════════════════════
 * Global error handler — catches all errors thrown in routes/services.
 * 
 * PDF Section 3.3 - Error Handling Contract:
 *   400 → { "error": "invalid_request", "message": "..." }
 *   404 → { "error": "not_found", "message": "..." }
 *   500 → { "error": "server_error", "message": "..." }
 */

import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { config } from '../config';

// Map status codes to error types (PDF Sec 3.3)
const errorTypeMap: Record<number, string> = {
  400: 'invalid_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  500: 'server_error',
};

export const errorHandler = (
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Unexpected error';

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = (err as any).errors?.map((e: any) => e.message).join(', ') || err.message;
  } else if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    message = 'A record with this value already exists';
  } else {
    message = err.message || 'Unexpected error';
  }

  const errorType = errorTypeMap[statusCode] || 'server_error';

  // Log errors in development
  if (config.nodeEnv === 'development') {
    console.error(`❌ [${statusCode}] ${message}`);
    if (statusCode === 500) {
      console.error(err.stack);
    }
  }

  res.status(statusCode).json({
    error: errorType,
    message,
    ...(config.nodeEnv === 'development' && statusCode === 500
      ? { stack: err.stack }
      : {}),
  });
};
