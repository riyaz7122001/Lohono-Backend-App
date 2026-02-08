/**
 * ═══════════════════════════════════════════════════════════
 * Response Helper - Consistent API Responses
 * ═══════════════════════════════════════════════════════════
 * Standardizes all API response formats.
 */

import { Response } from 'express';

export const sendSuccess = (
  res: Response,
  data: any,
  statusCode: number = 200,
  meta?: any
): void => {
  const response: any = {};
  if (meta) response.meta = meta;
  response.data = data;
  res.status(statusCode).json(response);
};

/**
 * PDF Section 3.3 - Error Handling Contract:
 *   { "error": "error_type", "message": "description" }
 */
export const sendError = (
  res: Response,
  statusCode: number,
  errorType: string,
  message: string
): void => {
  res.status(statusCode).json({
    error: errorType,
    message,
  });
};
