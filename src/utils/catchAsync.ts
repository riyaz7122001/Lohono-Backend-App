/**
 * ═══════════════════════════════════════════════════════════
 * catchAsync - Async Error Wrapper
 * ═══════════════════════════════════════════════════════════
 * Wraps async route handlers to catch errors and pass them
 * to the global error handling middleware.
 * Eliminates the need for try/catch in every controller.
 */

import { Request, Response, NextFunction } from 'express';

type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<any>;

export const catchAsync = (fn: AsyncHandler) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
